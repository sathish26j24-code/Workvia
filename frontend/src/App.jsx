import { AuthView } from './components/AuthView.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { Dashboard } from './pages/Dashboard.jsx';

function AppRouter() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-page">
        <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Loading Workvia...</div>
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthView />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
