import React, { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { oggiLocale } from '../utils/helpers';
import { ricorrentiMancanti } from '../utils/ricorrenti';

const SpeseContext = createContext();

const ULTIMO_MESE = 'casaapp_ultima_espansione_ricorrenti';

export function SpeseProvider({ children }) {
  const [spese, setSpese] = useLocalStorage('casaapp_spese', () => []);

  // Crea le spese ricorrenti all'avvio e quando l'app torna in primo piano
  useEffect(() => {
    const aggiungiRicorrenti = () => {
      const meseCorrente = oggiLocale().slice(0, 7);
      const ultimoMese = localStorage.getItem(ULTIMO_MESE);
      if (ultimoMese === meseCorrente) return;

      // Segna subito il mese come elaborato per evitare doppia esecuzione in Strict Mode
      localStorage.setItem(ULTIMO_MESE, meseCorrente);
      setSpese((prev) => [...prev, ...ricorrentiMancanti(prev, ultimoMese, meseCorrente)]);
    };

    aggiungiRicorrenti();
    const seVisibile = () => {
      if (!document.hidden) aggiungiRicorrenti();
    };
    document.addEventListener('visibilitychange', seVisibile);
    return () => document.removeEventListener('visibilitychange', seVisibile);
  }, [setSpese]);

  const aggiungiSpesa = (nuovaSpesa) => {
    const id = crypto.randomUUID();
    setSpese((prev) => [...prev, { ...nuovaSpesa, id }]);
    return id;
  };

  // Restituisce la funzione che annulla
  const eliminaSpesa = (id) => {
    const tolta = spese.find((s) => s.id === id);
    setSpese((prev) => prev.filter((s) => s.id !== id));
    return () => setSpese((prev) => [...prev, tolta]);
  };

  const modificaSpesa = (id, datiAggiornati) => {
    setSpese((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nuova = { ...s, ...datiAggiornati };
        if (nuova.data !== s.data) delete nuova.giornoRicorrenza;
        return nuova;
      }),
    );
  };

  const riassegnaCategoria = (vecchia, nuova) => {
    setSpese((prev) => prev.map((s) => (s.categoria === vecchia ? { ...s, categoria: nuova } : s)));
  };

  return (
    <SpeseContext.Provider
      value={{
        spese,
        aggiungiSpesa,
        eliminaSpesa,
        riassegnaCategoria,
        modificaSpesa,
      }}
    >
      {children}
    </SpeseContext.Provider>
  );
}

export function useSpese() {
  const context = useContext(SpeseContext);
  if (!context) throw new Error('useSpese deve essere usato dentro SpeseProvider');
  return context;
}
