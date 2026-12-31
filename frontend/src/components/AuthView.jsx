import { ArrowRight, Eye, EyeOff, Lock, Mail, Phone, Sparkles, User } from 'lucide-react';
import { useState } from 'react';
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
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@workvia.app');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('workvia123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(password);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, phone, password);
      }
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <div className="auth-card">
          {/* Workvia Logo */}
          <div className="auth-brand-row">
            <div className="brand-mark auth-logo-mark">W</div>
            <span className="brand-name">Workvia</span>
            <span className="auth-soft-pill">
              <Sparkles size={12} strokeWidth={2} />
              Workspace
            </span>
          </div>

          {/* Welcome Heading */}
          <div className="auth-heading">
            <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
            <p>
              {mode === 'login'
                ? 'Sign in to your Workvia workspace to track projects and tasks.'
                : 'Join Workvia with your details to set up your workspace.'}
            </p>
          </div>

          {error && (
            <div className="error-banner" role="alert">
              {error}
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

            <div className="field">
              <label htmlFor="auth-password">Password</label>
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

              {mode === 'register' && password.length > 0 && (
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

            {mode === 'register' && (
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
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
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
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                ? 'Log in to Workvia'
                : 'Create Account'}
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
                  }}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => {
                    setMode('login');
                    setEmail('demo@workvia.app');
                    setPassword('workvia123');
                    setConfirmPassword('');
                    setError('');
                  }}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
