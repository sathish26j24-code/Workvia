import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export function AuthView() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@workvia.app');
  const [password, setPassword] = useState('workvia123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="brand" style={{ padding: 0 }}>
          <div className="brand-mark">W</div>
          <div>
            <div className="brand-name">Workvia</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Modular workspace & project delivery
            </div>
          </div>
        </div>

        {error && <div className="error-banner" role="alert">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign in to Workvia'
              : 'Create Account'}
          </button>
        </form>

        <div style={{ fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center' }}>
          {mode === 'login' ? (
            <>
              New to Workvia?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setEmail('');
                  setPassword('');
                  setError('');
                }}
                style={{ border: 'none', background: 'none', color: 'var(--brand)', fontWeight: 600 }}
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setEmail('demo@workvia.app');
                  setPassword('workvia123');
                  setError('');
                }}
                style={{ border: 'none', background: 'none', color: 'var(--brand)', fontWeight: 600 }}
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
