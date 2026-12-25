import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const AppContext = createContext();

const COLORI_DEFAULT = ['#5C6BC0', '#26A69A', '#FF7043', '#EC407A', '#AB47BC', '#42A5F5'];

// Numero massimo di utenti = numero di colori disponibili
export const MAX_UTENTI = COLORI_DEFAULT.length;

export function AppProvider({ children }) {
  const [utenti, setUtenti] = useLocalStorage('casaapp_utenti', () => []);

  const [utenteAttivoId, setUtenteAttivoId] = useState(() => localStorage.getItem('casaapp_utente'));

  useEffect(() => {
    if (utenteAttivoId) localStorage.setItem('casaapp_utente', utenteAttivoId);
    else localStorage.removeItem('casaapp_utente');
  }, [utenteAttivoId]);

  const utenteAttivo = utenti.find((u) => u.id === utenteAttivoId) || null;

  const aggiungiUtente = (nome) => {
    if (utenti.length >= MAX_UTENTI) return null; // limite massimo raggiunto
    // Validazione: nome non può essere duplicato (case-insensitive)
    const nomeTrim = nome.trim();
    if (utenti.some((u) => u.nome.trim().toLowerCase() === nomeTrim.toLowerCase())) return null;
    const id = `u_${crypto.randomUUID()}`;
    const coloriUsati = utenti.map((u) => u.coloreAvatar);
    const colore = COLORI_DEFAULT.find((c) => !coloriUsati.includes(c)) || COLORI_DEFAULT[0];
    const coloreSecondario = COLORI_DEFAULT.find((c) => c !== colore) || COLORI_DEFAULT[1];
    setUtenti((prev) => [
      ...prev,
      { id, nome: nomeTrim, coloreAvatar: colore, coloreApp: colore, coloreSecondario, modalita: 'auto' },
    ]);
    return id;
  };

  // Restituisce true se la modifica è andata a buon fine, false se il nome è duplicato
  const modificaUtente = (id, dati) => {
    if (dati.nome !== undefined) {
      const nomeTrim = dati.nome.trim();
      if (utenti.some((u) => u.id !== id && u.nome.trim().toLowerCase() === nomeTrim.toLowerCase())) {
        return false;
      }
      dati = { ...dati, nome: nomeTrim };
    }
    setUtenti((prev) => prev.map((u) => (u.id === id ? { ...u, ...dati } : u)));
    return true;
  };

  const eliminaUtente = (id) => {
    setUtenti((prev) => prev.filter((u) => u.id !== id));
    if (utenteAttivoId === id) setUtenteAttivoId(null);
  };

  return (
    <AppContext.Provider
      value={{
        utenti,
        utenteAttivo,
        utenteAttivoId,
        setUtenteAttivoId,
        aggiungiUtente,
        modificaUtente,
        eliminaUtente,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp deve essere usato dentro AppProvider');
  return context;
}
