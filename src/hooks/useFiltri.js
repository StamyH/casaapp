import { useState } from 'react';

// I filtri scelti (bozza) valgono solo dopo "Applica"
export function useFiltri(vuoti) {
  const [bozza, setBozza] = useState(vuoti);
  const [attivi, setAttivi] = useState(vuoti);
  const diversi = (a, b) => Object.keys(vuoti).filter((k) => a[k] !== b[k]).length;

  return {
    attivi,
    quanti: diversi(attivi, vuoti),
    modificati: diversi(bozza, attivi) > 0,
    campo: (nome) => ({
      value: bozza[nome],
      onScegli: (valore) => setBozza((prev) => ({ ...prev, [nome]: valore })),
    }),
    applica: () => setAttivi(bozza),
    azzera: () => {
      setBozza(vuoti);
      setAttivi(vuoti);
    },
  };
}
