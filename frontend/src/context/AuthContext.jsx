import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionNotice, setSessionNotice] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
    } else {
      api
        .me()
        .then((data) => setUser(data.user))
        .catch(() => {
          setToken(null);
          setSessionNotice('Your previous session expired. Please sign in again.');
        })
        .finally(() => setLoading(false));
    }

    function handleSessionExpired(event) {
      setToken(null);
      setUser(null);
      setSessionNotice(event.detail || 'Your session has expired. Please sign in again.');
    }

    window.addEventListener('workvia:session-expired', handleSessionExpired);
    return () => window.removeEventListener('workvia:session-expired', handleSessionExpired);
  }, []);

  async function login(email, password) {
    setSessionNotice('');
    const data = await api.login({ email, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, phone, password) {
    setSessionNotice('');
    const data = await api.register({ name, email, phone, password });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      if (getToken()) {
        await api.logout();
      }
    } catch {
      // Ignore network/expired errors during local sign-out
    } finally {
      setToken(null);
      setUser(null);
      setSessionNotice('');
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionNotice,
        clearSessionNotice: () => setSessionNotice(''),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
