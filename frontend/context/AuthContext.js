import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { authMe } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('medicore_token') : null;
    if (token) {
      // First decode token locally for instant load, then verify with server
      try {
        const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
        if (payload.exp * 1000 > Date.now()) {
          // Set from token immediately so pages don't flicker
          setUser({
            name:      payload.name,
            email:     payload.email,
            role:      payload.role,
            patientId: payload.patientId || null,
            doctorId:  payload.doctorId  || null,
            userId:    payload.userId,
          });
        }
      } catch (e) {
        // Bad token format - ignore, server will reject it
      }

      // Then verify with server and get full user data
      authMe()
        .then((data) => {
          setUser(data);
        })
        .catch(() => {
          localStorage.removeItem('medicore_token');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('medicore_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('medicore_token');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
