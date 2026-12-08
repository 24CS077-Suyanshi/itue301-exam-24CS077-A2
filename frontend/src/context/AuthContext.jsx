import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'swiftparcel_auth';

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { customer: null, token: null };
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
    };
  } catch {
    return { customer: null, token: null };
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initial = loadStoredAuth();
  const [customer, setCustomer] = useState(initial.customer);
  const [token, setToken] = useState(initial.token);

  const role = customer?.role || null;

  function login(customerData, jwtToken) {
    setCustomer(customerData);
    setToken(jwtToken);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ customer: customerData, token: jwtToken })
    );
  }

  function logout() {
    setCustomer(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
