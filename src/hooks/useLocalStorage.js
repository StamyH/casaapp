import { useState, useEffect } from 'react';
import { formatoVecchio } from '../utils/conversione';

export function useLocalStorage(key, initializer) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initializer();
    } catch {
      return initializer();
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [state, key]);

  // Se un'altra scheda salva, si riparte dai suoi dati invece di cancellarli
  useEffect(() => {
    const daAltraScheda = (e) => {
      if (e.key !== key || !e.newValue) return;
      const valore = JSON.parse(e.newValue);
      if (formatoVecchio(key, valore)) window.location.reload();
      else setState(valore);
    };
    window.addEventListener('storage', daAltraScheda);
    return () => window.removeEventListener('storage', daAltraScheda);
  }, [key]);

  return [state, setState];
}
