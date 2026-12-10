import React, { createContext, useContext, useState, useEffect } from 'react';

const AdminAuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'jerush_admin_auth';
const TOKEN_STORAGE_KEY = 'jerush_admin_token';

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check localStorage and verify server-issued token on mount
  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);

      if (token && storedUser) {
        try {
          const res = await fetch('/api/auth.php?action=verify', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'X-Admin-Token': token
            },
            cache: 'no-store'
          });
          if (res.ok) {
            const data = await res.json();
            if (data.success && data.user) {
              setUser(data.user);
              setIsAuthenticated(true);
              localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data.user));
            } else {
              throw new Error('Verify failed');
            }
          } else {
            throw new Error('Invalid token');
          }
        } catch (e) {
          localStorage.removeItem(AUTH_STORAGE_KEY);
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setUser(null);
          setIsAuthenticated(false);
        }
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
      setLoading(false);
    };
    verifyToken();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth.php?action=login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        cache: 'no-store',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.token) {
        setUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data.user));
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
        return { success: true };
      }
      return {
        success: false,
        message: data.message || 'Invalid credentials. Please try again.'
      };
    } catch (err) {
      return { success: false, message: 'Authentication server is unreachable. Please verify PHP API connectivity.' };
    }
  };

  const logout = async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);

    if (token) {
      try {
        await fetch('/api/auth.php?action=logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'X-Admin-Token': token
          }
        });
      } catch (e) {
        // Ignore network errors during client logout cleanup
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-brandSky border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <AdminAuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
