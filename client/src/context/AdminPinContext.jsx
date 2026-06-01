import { createContext, useContext, useState, useCallback } from 'react';

const AdminPinContext = createContext(null);

export function AdminPinProvider({ children }) {
  const [pin, setPinState] = useState(() => sessionStorage.getItem('adminPin') || '');

  const setPin = useCallback((value) => {
    setPinState(value);
    if (value) sessionStorage.setItem('adminPin', value);
    else sessionStorage.removeItem('adminPin');
  }, []);

  const ensurePin = useCallback(() => {
    if (pin) return pin;
    const entered = window.prompt('Enter admin PIN:');
    if (entered) {
      setPin(entered);
      return entered;
    }
    return null;
  }, [pin, setPin]);

  return (
    <AdminPinContext.Provider value={{ pin, setPin, ensurePin }}>
      {children}
    </AdminPinContext.Provider>
  );
}

export function useAdminPin() {
  const ctx = useContext(AdminPinContext);
  if (!ctx) throw new Error('useAdminPin must be used within AdminPinProvider');
  return ctx;
}
