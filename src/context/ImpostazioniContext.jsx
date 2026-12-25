import React, { createContext, useContext, useState, useEffect } from 'react';

const ImpostazioniContext = createContext();

const IMPOSTAZIONI_INIZIALI = {
  nomeCasa: 'Casa',
  primoGiornoSettimana: 1,
  categorie: [
    { nome: 'spesa', icona: '🛒' },
    { nome: 'bolletta', icona: '⚡' },
    { nome: 'affitto', icona: '🏠' },
    { nome: 'altro', icona: '📦' },
  ],
};

export function ImpostazioniProvider({ children }) {
  const [impostazioni, setImpostazioni] = useState(() => {
    try {
      const saved = localStorage.getItem('casaapp_impostazioni');
      if (!saved) return IMPOSTAZIONI_INIZIALI;
      const parsed = JSON.parse(saved);
      if (parsed.categorie && typeof parsed.categorie[0] === 'string') {
        parsed.categorie = parsed.categorie.map((nome) => ({ nome, icona: '📦' }));
      }
      return {
        nomeCasa: parsed.nomeCasa || IMPOSTAZIONI_INIZIALI.nomeCasa,
        primoGiornoSettimana: parsed.primoGiornoSettimana ?? IMPOSTAZIONI_INIZIALI.primoGiornoSettimana,
        categorie: parsed.categorie || IMPOSTAZIONI_INIZIALI.categorie,
      };
    } catch {
      return IMPOSTAZIONI_INIZIALI;
    }
  });

  useEffect(() => {
    localStorage.setItem('casaapp_impostazioni', JSON.stringify(impostazioni));
  }, [impostazioni]);

  const aggiornaImpostazioni = (nuove) => {
    setImpostazioni((prev) => ({ ...prev, ...nuove }));
  };

  return (
    <ImpostazioniContext.Provider value={{ impostazioni, aggiornaImpostazioni }}>
      {children}
    </ImpostazioniContext.Provider>
  );
}

export function useImpostazioni() {
  const context = useContext(ImpostazioniContext);
  if (!context) throw new Error('useImpostazioni deve essere usato dentro ImpostazioniProvider');
  return context;
}
