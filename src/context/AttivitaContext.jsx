import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { completamentoDel, diTurno, oggiLocale } from '../utils/helpers';
import { useApp } from './AppContext';

const AttivitaContext = createContext();

export function AttivitaProvider({ children }) {
  const { persone } = useApp();
  const [salvate, setSalvate] = useLocalStorage('casaapp_attivita', () => []);
  const [storicoCompletamenti, setStorico] = useLocalStorage('casaapp_storico_attivita', () => []);

  // Si aggiorna quando l'app torna in primo piano dopo una notte
  const [oggi, setOggi] = useState(oggiLocale);
  useEffect(() => {
    const seVisibile = () => {
      if (!document.hidden) setOggi(oggiLocale());
    };
    document.addEventListener('visibilitychange', seVisibile);
    return () => document.removeEventListener('visibilitychange', seVisibile);
  }, []);

  // Con lo stato di oggi: la spunta sta solo nello storico
  const attivita = useMemo(
    () =>
      salvate.map((a) => {
        const fatta = completamentoDel(a, storicoCompletamenti, oggi);
        return {
          ...a,
          ...(a.aTurno && { assegnatoId: diTurno(a, storicoCompletamenti, persone, oggi) }),
          completato: !!fatta,
          completatoDaId: fatta?.utenteId ?? null,
        };
      }),
    [salvate, storicoCompletamenti, persone, oggi],
  );

  const aggiungiAttivita = (nuova) => setSalvate((prev) => [...prev, { ...nuova, id: crypto.randomUUID() }]);

  const toggleAttivita = (id, utenteId) => {
    const data = oggiLocale();
    setOggi(data);
    const task = salvate.find((a) => a.id === id);
    if (!task) return;
    setStorico((prev) => {
      const fatta = completamentoDel(task, prev, data);
      if (fatta) return prev.filter((c) => c.id !== fatta.id);
      return [
        ...prev,
        { id: crypto.randomUUID(), taskId: id, titolo: task.titolo, utenteId: utenteId ?? null, data },
      ];
    });
  };

  // Restituisce la funzione che annulla
  const eliminaAttivita = (id) => {
    const tolta = salvate.find((a) => a.id === id);
    setSalvate((prev) => prev.filter((a) => a.id !== id));
    return () => setSalvate((prev) => [...prev, tolta]);
  };

  const modificaAttivita = (id, dati) =>
    setSalvate((prev) => prev.map((a) => (a.id === id ? { ...a, ...dati } : a)));

  return (
    <AttivitaContext.Provider
      value={{
        attivita,
        storicoCompletamenti,
        aggiungiAttivita,
        toggleAttivita,
        eliminaAttivita,
        modificaAttivita,
      }}
    >
      {children}
    </AttivitaContext.Provider>
  );
}

export function useAttivita() {
  const context = useContext(AttivitaContext);
  if (!context) throw new Error('useAttivita deve essere usato dentro AttivitaProvider');
  return context;
}
