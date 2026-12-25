import React, { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { oggiLocale, periodo } from '../utils/helpers';

const AttivitaContext = createContext();

export function AttivitaProvider({ children }) {
  const [attivita, setAttivita] = useLocalStorage('casaapp_attivita', () => []);
  const [storicoCompletamenti, setStoricoCompletamenti] = useLocalStorage(
    'casaapp_storico_attivita',
    () => [],
  );

  useEffect(() => {
    const resetSeNecessario = () => {
      const oggiStr = oggiLocale();
      const ultimoReset = localStorage.getItem('casaapp_ultimo_reset');
      if (ultimoReset === oggiStr) return;

      setAttivita((prev) =>
        prev.map((att) => {
          const stessoPeriodo =
            att.frequenza === 'specifica' ||
            (ultimoReset && periodo(att.frequenza, ultimoReset) === periodo(att.frequenza, oggiStr));
          return !att.completato || stessoPeriodo ? att : { ...att, completato: false, completatoDa: null };
        }),
      );

      localStorage.setItem('casaapp_ultimo_reset', oggiStr);
    };

    resetSeNecessario();

    // Riesegui il reset anche quando l'app torna in primo piano dopo una notte
    const handleVisibility = () => {
      if (!document.hidden) resetSeNecessario();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [setAttivita]);

  const aggiungiAttivita = (nuovaAttivita) => {
    setAttivita((prev) => [...prev, { ...nuovaAttivita, id: crypto.randomUUID(), completato: false }]);
  };

  const toggleAttivita = (id, utente) => {
    const att = attivita.find((a) => a.id === id);
    if (!att) return;

    const nuovoStato = !att.completato;
    const oggi = oggiLocale();

    setAttivita((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, completato: nuovoStato, completatoDa: nuovoStato ? utente : null } : a,
      ),
    );

    if (nuovoStato) {
      setStoricoCompletamenti((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          taskId: id,
          taskTitolo: att.titolo,
          completatoDa: utente || 'sconosciuto',
          data: oggi,
        },
      ]);
    } else {
      setStoricoCompletamenti((prev) => {
        const idx = [...prev].reverse().findIndex((s) => s.taskId === id);
        if (idx === -1) return prev;
        return prev.filter((_, i) => i !== prev.length - 1 - idx);
      });
    }
  };

  const eliminaAttivita = (id) => {
    setAttivita((prev) => prev.filter((a) => a.id !== id));
  };

  const modificaAttivita = (id, datiAggiornati) => {
    setAttivita((prev) => prev.map((a) => (a.id === id ? { ...a, ...datiAggiornati } : a)));
  };

  const aggiornaRiferimentiUtente = (vecchioNome, nuovoNome) => {
    setAttivita((prev) =>
      prev.map((a) => ({
        ...a,
        assegnato: a.assegnato === vecchioNome ? nuovoNome : a.assegnato,
        completatoDa: a.completatoDa === vecchioNome ? nuovoNome : a.completatoDa,
      })),
    );
    setStoricoCompletamenti((prev) =>
      prev.map((s) => ({
        ...s,
        completatoDa: s.completatoDa === vecchioNome ? nuovoNome : s.completatoDa,
      })),
    );
  };

  return (
    <AttivitaContext.Provider
      value={{
        attivita,
        storicoCompletamenti,
        aggiungiAttivita,
        toggleAttivita,
        eliminaAttivita,
        modificaAttivita,
        aggiornaRiferimentiUtente,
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
