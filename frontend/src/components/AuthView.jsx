import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  Server,
  Sparkles,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { api, getApiBase, setApiBase } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from './ui/index.js';

function getPasswordStrength(value) {
  if (!value) return { score: 0, label: '', tone: 'neutral' };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value)) score += 1;
  if (/[0-9]/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', tone: 'danger' };
  if (score === 2) return { score: 2, label: 'Fair', tone: 'warning' };
  if (score === 3) return { score: 3, label: 'Good', tone: 'blue' };
  return { score: 4, label: 'Strong', tone: 'success' };
}

export function AuthView() {
  const { login, register, sessionNotice, clearSessionNotice } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [forgotStep, setForgotStep] = useState('email'); // 'email' | 'verify' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@workvia.app');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('workvia123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [devCodeHint, setDevCodeHint] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverOpen, setServerOpen] = useState(false);
  const [serverUrl, setServerUrl] = useState(() => getApiBase());

  const strength = getPasswordStrength(password);

  function switchToLogin() {
    setMode('login');
    setForgotStep('email');
    setEmail('demo@workvia.app');
    setPassword('workvia123');
    setConfirmPassword('');
    setResetCode('');
    setDevCodeHint('');
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    clearSessionNotice();

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (mode === 'forgot' && forgotStep === 'reset' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else if (mode === 'register') {
        await register(name, email, phone, password);
      } else if (mode === 'forgot') {
        if (forgotStep === 'email') {
          const res = await api.forgotPassword(email);
          setDevCodeHint(res.devCode || '');
          setSuccessMsg(res.message);
          setForgotStep('verify');
        } else if (forgotStep === 'verify') {
          await api.verifyResetCode(email, resetCode.trim());
          setSuccessMsg('Email verified. Choose a new password.');
          setPassword('');
          setConfirmPassword('');
          setForgotStep('reset');
        } else if (forgotStep === 'reset') {
          const res = await api.resetPassword(email, resetCode.trim(), password);
          switchToLogin();
          setEmail(email);
          setPassword('');
          setSuccessMsg(res.message);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const heading =
    mode === 'login'
      ? 'Welcome back'
      : mode === 'register'
      ? 'Create your account'
      : forgotStep === 'email'
      ? 'Forgot your password?'
      : forgotStep === 'verify'
      ? 'Verify your email'
      : 'Set a new password';

  const subtitle =
    mode === 'login'
      ? 'Sign in to your Workvia workspace to track projects and tasks.'
      : mode === 'register'
      ? 'Join Workvia with your details to set up your workspace.'
      : forgotStep === 'email'
      ? 'Enter your email address and we will send a 6-digit verification code.'
      : forgotStep === 'verify'
      ? `Enter the 6-digit code sent to ${email}.`
      : 'Create a strong new password for your Workvia account.';

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <div className="auth-card">
          {/* Workvia Logo */}
          <div className="auth-brand-row">
            <img src="/workvia-logo.png" alt="Workvia" className="brand-logo-img" />
            <span className="auth-soft-pill">
              <Sparkles size={12} strokeWidth={2} />
              Workspace
            </span>
          </div>

          {/* Step indicator for Forgot Password */}
          {mode === 'forgot' && (
            <div className="forgot-steps" aria-label="Password reset progress">
              <span className={`forgot-step ${forgotStep === 'email' ? 'active' : 'done'}`}>
                1. Email
              </span>
              <span className={`forgot-step ${forgotStep === 'verify' ? 'active' : forgotStep === 'reset' ? 'done' : ''}`}>
                2. Verify
              </span>
              <span className={`forgot-step ${forgotStep === 'reset' ? 'active' : ''}`}>
                3. Reset
              </span>
            </div>
          )}

          {/* Welcome Heading */}
          <div className="auth-heading">
            <h1>{heading}</h1>
            <p>{subtitle}</p>
          </div>

          {sessionNotice && !error && !successMsg && (
            <div className="session-notice-banner" role="status">
              <span>{sessionNotice}</span>
            </div>
          )}

          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="success-banner" role="status">
              <CheckCircle2 size={15} />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'forgot' && forgotStep === 'verify' && devCodeHint && (
            <div className="auth-demo-box">
              <span>Verification code:</span>
              <code>{devCodeHint}</code>
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">Full Name</label>
                <div className="input-with-icon">
                  <User size={16} className="input-icon" />
                  <input
                    id="auth-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                  />
                </div>
              </div>
            )}

            {(mode !== 'forgot' || forgotStep === 'email') && (
              <div className="field">
                <label htmlFor="auth-email">Email Address</label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                  />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-phone">Phone Number</label>
                <div className="input-with-icon">
                  <Phone size={16} className="input-icon" />
                  <input
                    id="auth-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                  />
                </div>
              </div>
            )}

            {mode === 'forgot' && forgotStep === 'verify' && (
              <div className="field">
                <label htmlFor="auth-code">6-Digit Verification Code</label>
                <div className="input-with-icon">
                  <KeyRound size={16} className="input-icon" />
                  <input
                    id="auth-code"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="123456"
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register' || (mode === 'forgot' && forgotStep === 'reset')) && (
              <div className="field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="auth-password">
                    {mode === 'forgot' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      className="auth-link-btn"
                      style={{ fontSize: 12 }}
                      onClick={() => {
                        setMode('forgot');
                        setForgotStep('email');
                        setError('');
                        setSuccessMsg('');
                      }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    style={{ paddingRight: 38 }}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {(mode === 'register' || (mode === 'forgot' && forgotStep === 'reset')) &&
                  password.length > 0 && (
                    <div className="strength-meter" aria-live="polite">
                      <div className="strength-bars">
                        {[1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            className={`strength-bar ${
                              step <= strength.score ? `strength-${strength.tone}` : ''
                            }`}
                          />
                        ))}
                      </div>
                      <span className={`strength-label strength-text-${strength.tone}`}>
                        {strength.label}
                      </span>
                    </div>
                  )}
              </div>
            )}

            {(mode === 'register' || (mode === 'forgot' && forgotStep === 'reset')) && (
              <div className="field">
                <label htmlFor="auth-confirm-password">Confirm Password</label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    style={{ paddingRight: 38 }}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    title={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              className="auth-submit-btn"
              disabled={submitting}
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Log in to Workvia'
                : mode === 'register'
                ? 'Create Account'
                : forgotStep === 'email'
                ? 'Send Verification Code'
                : forgotStep === 'verify'
                ? 'Verify Code'
                : 'Reset Password'}
              {!submitting && <ArrowRight size={16} />}
            </Button>
          </form>

          {mode === 'login' && (
            <div className="auth-demo-box">
              <span>Demo account:</span>
              <code>demo@workvia.app</code>
              <span>/</span>
              <code>workvia123</code>
            </div>
          )}

          <div style={{ textAlign: 'center' }}>
            <button
              type="button"
              className="auth-link-btn"
              style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
              onClick={() => setServerOpen((prev) => !prev)}
            >
              <Server size={13} />
              {serverOpen ? 'Hide Server URL' : 'Configure Server URL'}
            </button>
          </div>

          {serverOpen && (
            <div className="field" style={{ background: 'var(--bg-subtle)', padding: 10, borderRadius: 10, border: '1px solid var(--border)' }}>
              <label htmlFor="api-base-url">Backend API URL</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="api-base-url"
                  value={serverUrl}
                  onChange={(e) => setServerUrl(e.target.value)}
                  placeholder="http://10.10.39.166:4000/api"
                  style={{ flex: 1 }}
                />
                <Button
                  variant="secondary"
                  onClick={() => {
                    setApiBase(serverUrl);
                    setServerUrl(getApiBase());
                    setSuccessMsg(`Server set to ${getApiBase()}`);
                    setError('');
                  }}
                >
                  Save
                </Button>
              </div>
            </div>
          )}

          <div className="auth-footer-switch">
            {mode === 'login' ? (
              <>
                New to Workvia?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => {
                    setMode('register');
                    setEmail('');
                    setPhone('');
                    setPassword('');
                    setConfirmPassword('');
                    setError('');
                    setSuccessMsg('');
                  }}
                >
                  Create an account
                </button>
              </>
            ) : (
              <button
                type="button"
                className="auth-link-btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => {
                  switchToLogin();
                  setSuccessMsg('');
                }}
              >
                <ArrowLeft size={14} />
                Back to Sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
