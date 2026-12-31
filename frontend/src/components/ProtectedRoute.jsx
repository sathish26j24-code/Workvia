import { useAuth } from '../context/AuthContext.jsx';
import { AuthView } from './AuthView.jsx';

/**
 * Guards authenticated routes. Displays a loading state while verifying
 * the session token and renders AuthView when unauthenticated or expired.
 */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-page" aria-busy="true">
        <div className="session-loading-card">
          <img src="/workvia-logo.png" alt="Workvia" className="brand-logo-img" style={{ height: 28 }} />
          <div>Verifying your Workvia session...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthView />;
  }

  return children;
}
