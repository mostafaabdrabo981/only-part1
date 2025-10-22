import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const ENABLE_CSRF = (import.meta.env.VITE_ENABLE_CSRF === 'true');

// Create a context for the CSRF token
const CsrfContext = createContext();

// Custom hook to use the CSRF context
export const useCsrf = () => {
  return useContext(CsrfContext);
};

// Provider component to fetch and manage the CSRF token
export const CsrfProvider = ({ children }) => {
  const [csrfToken, setCsrfToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        if (!ENABLE_CSRF) {
          setCsrfToken(null);
          return;
        }
        const res = await api.get('/csrf/token');
        const token = res?.data?.csrfToken || null;
        if (token) {
          api.defaults.headers['X-CSRF-Token'] = token;
          setCsrfToken(token);
        } else {
          setCsrfToken('token-missing-in-body');
        }
      } catch (error) {
        console.error('Failed to fetch CSRF token:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCsrfToken();
  }, []);

  return (
    <CsrfContext.Provider value={{ csrfToken, loading }}>
      {children}
    </CsrfContext.Provider>
  );
};