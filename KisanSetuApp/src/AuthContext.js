import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken]   = useState(null);
  const [phone, setPhone]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore saved token on app launch
    (async () => {
      try {
        const t = await SecureStore.getItemAsync('token');
        const p = await SecureStore.getItemAsync('phone');
        if (t && p) { setToken(t); setPhone(p); }
      } catch (_) {}
      setLoading(false);
    })();
  }, []);

  async function signIn(tok, ph) {
    await SecureStore.setItemAsync('token', tok);
    await SecureStore.setItemAsync('phone', ph);
    setToken(tok);
    setPhone(ph);
  }

  async function signOut() {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('phone');
    setToken(null);
    setPhone(null);
  }

  return (
    <AuthContext.Provider value={{ token, phone, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
