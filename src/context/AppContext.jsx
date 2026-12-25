import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { aggiornaDati } from '../utils/backup';
import { COLORE_NEUTRO, COLORI_TEMA } from '../tema';

export const AppContext = createContext();

const COLORI_DEFAULT = COLORI_TEMA.map((c) => c.valore);

// Numero massimo di utenti = numero di colori disponibili
export const MAX_UTENTI = COLORI_DEFAULT.length;

export function AppProvider({ children }) {
  useState(aggiornaDati); // prima che chiunque legga i dati

  // Anche le persone eliminate, che danno un nome alle spese e alle attività passate
  const [persone, setPersone] = useLocalStorage('casaapp_utenti', () => []);
  const utenti = useMemo(() => persone.filter((p) => !p.eliminato), [persone]);

  const [utenteAttivoId, setUtenteAttivoId] = useState(() => localStorage.getItem('casaapp_utente'));

  useEffect(() => {
    if (utenteAttivoId) localStorage.setItem('casaapp_utente', utenteAttivoId);
    else localStorage.removeItem('casaapp_utente');
  }, [utenteAttivoId]);

  const utenteAttivo = utenti.find((u) => u.id === utenteAttivoId) || null;

  // Nome e colore di chiunque compaia nei dati
  const persona = (id) => {
    const p = persone.find((x) => x.id === id);
    return {
      nome: p ? `${p.nome}${p.eliminato ? ' (eliminato)' : ''}` : 'Sconosciuto',
      coloreAvatar: p?.coloreAvatar ?? COLORE_NEUTRO,
    };
  };

  const aggiungiUtente = (nome) => {
    if (utenti.length >= MAX_UTENTI) return null; // limite massimo raggiunto
    // Validazione: nome non può essere duplicato (case-insensitive)
    const nomeTrim = nome.trim();
    if (utenti.some((u) => u.nome.trim().toLowerCase() === nomeTrim.toLowerCase())) return null;
    // Chi torna ritrova il suo storico
    const tornata = persone.find((p) => p.eliminato && p.nome.toLowerCase() === nomeTrim.toLowerCase());
    const id = tornata?.id ?? `u_${crypto.randomUUID()}`;
    const coloriUsati = utenti.map((u) => u.coloreAvatar);
    const colore = COLORI_DEFAULT.find((c) => !coloriUsati.includes(c)) || COLORI_DEFAULT[0];
    const coloreSecondario = COLORI_DEFAULT.find((c) => c !== colore) || COLORI_DEFAULT[1];
    setPersone((prev) => [
      ...prev.filter((p) => p.id !== id),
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
    setPersone((prev) => prev.map((u) => (u.id === id ? { ...u, ...dati } : u)));
    return true;
  };

  const eliminaUtente = (id) => {
    setPersone((prev) => prev.map((u) => (u.id === id ? { ...u, eliminato: true } : u)));
    if (utenteAttivoId === id) setUtenteAttivoId(null);
  };

  return (
    <AppContext.Provider
      value={{
        utenti,
        persone,
        persona,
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
