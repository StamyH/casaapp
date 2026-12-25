import React, { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { oggiLocale } from '../utils/helpers';
import { ricorrentiMancanti } from '../utils/ricorrenti';

const SpeseContext = createContext();

const ULTIMO_MESE = 'casaapp_ultima_espansione_ricorrenti';

function speseIniziali() {
  const mm = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const oggi = new Date();

  let nomeA = 'Utente 1', nomeB = 'Utente 2';
  try {
    const utenti = JSON.parse(localStorage.getItem('casaapp_utenti') || '[]');
    if (utenti[0]?.nome) nomeA = utenti[0].nome;
    if (utenti[1]?.nome) nomeB = utenti[1].nome;
  } catch {}

  return [
    { id: 1, descrizione: 'Spesa supermercato', importo: 85.50, categoria: 'spesa', pagatore: nomeA, altroUtente: nomeB, divisione: 'metà', percentuale: 50, data: `${mm(oggi)}-15`, ricorrente: false },
    { id: 2, descrizione: 'Bolletta luce', importo: 120.00, categoria: 'bolletta', pagatore: nomeB, altroUtente: nomeA, divisione: 'metà', percentuale: 50, data: `${mm(oggi)}-10`, ricorrente: false },
    { id: 3, descrizione: 'Affitto', importo: 800.00, categoria: 'affitto', pagatore: nomeA, altroUtente: nomeB, divisione: 'metà', percentuale: 50, data: `${mm(oggi)}-01`, ricorrente: true },
    { id: 4, descrizione: 'Netflix', importo: 18.00, categoria: 'altro', pagatore: nomeB, altroUtente: nomeA, divisione: 'tutto_altro', percentuale: 100, data: `${mm(oggi)}-05`, ricorrente: true },
  ];
}

export function SpeseProvider({ children }) {
  const [spese, setSpese] = useLocalStorage('casaapp_spese', speseIniziali);

  // Crea le spese ricorrenti all'avvio e quando l'app torna in primo piano
  useEffect(() => {
    const aggiungiRicorrenti = () => {
      const meseCorrente = oggiLocale().slice(0, 7);
      const ultimoMese = localStorage.getItem(ULTIMO_MESE);
      if (ultimoMese === meseCorrente) return;

      // Segna subito il mese come elaborato per evitare doppia esecuzione in Strict Mode
      localStorage.setItem(ULTIMO_MESE, meseCorrente);
      setSpese(prev => [...prev, ...ricorrentiMancanti(prev, ultimoMese, meseCorrente)]);
    };

    aggiungiRicorrenti();
    const seVisibile = () => { if (!document.hidden) aggiungiRicorrenti(); };
    document.addEventListener('visibilitychange', seVisibile);
    return () => document.removeEventListener('visibilitychange', seVisibile);
  }, [setSpese]);

  const aggiungiSpesa = (nuovaSpesa) => {
    setSpese(prev => [...prev, { ...nuovaSpesa, id: crypto.randomUUID() }]);
  };

  const eliminaSpesa = (id) => {
    setSpese(prev => prev.filter(s => s.id !== id));
  };

  const modificaSpesa = (id, datiAggiornati) => {
    setSpese(prev => prev.map(s => {
      if (s.id !== id) return s;
      const nuova = { ...s, ...datiAggiornati };
      if (nuova.data !== s.data) delete nuova.giornoRicorrenza;
      return nuova;
    }));
  };

  const riassegnaCategoria = (vecchia, nuova) => {
    setSpese(prev => prev.map(s =>
      s.categoria === vecchia ? { ...s, categoria: nuova } : s
    ));
  };

  const aggiornaRiferimentiUtente = (vecchioNome, nuovoNome) => {
    setSpese(prev => prev.map(s => ({
      ...s,
      pagatore: s.pagatore === vecchioNome ? nuovoNome : s.pagatore,
      altroUtente: s.altroUtente === vecchioNome ? nuovoNome : s.altroUtente,
      partecipanti: s.partecipanti?.map(p => p === vecchioNome ? nuovoNome : p),
    })));
  };

  return (
    <SpeseContext.Provider value={{ spese, aggiungiSpesa, eliminaSpesa, riassegnaCategoria, modificaSpesa, aggiornaRiferimentiUtente }}>
      {children}
    </SpeseContext.Provider>
  );
}

export function useSpese() {
  const context = useContext(SpeseContext);
  if (!context) throw new Error('useSpese deve essere usato dentro SpeseProvider');
  return context;
}
