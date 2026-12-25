import React, { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const ListaContext = createContext();

// Qui e non nella pagina: "Annulla" deve valere anche dopo averla lasciata
export function ListaProvider({ children }) {
  const lista = useLocalStorage('casaapp_lista', () => []);
  return <ListaContext.Provider value={lista}>{children}</ListaContext.Provider>;
}

export function useLista() {
  const context = useContext(ListaContext);
  if (!context) throw new Error('useLista deve essere usato dentro ListaProvider');
  return context;
}
