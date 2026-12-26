import { useImpostazioni } from '../context/ImpostazioniContext';
import { useSpese } from '../context/SpeseContext';
import { maiuscola } from '../utils/helpers';

export const ICONA_BASE = '📦';

export function useCategorie() {
  const { impostazioni, aggiornaImpostazioni } = useImpostazioni();
  const { riassegnaCategoria } = useSpese();
  const { categorie } = impostazioni;

  // Per esempio "🛒 Spesa"
  const etichetta = (nome) =>
    `${categorie.find((c) => c.nome === nome)?.icona ?? ICONA_BASE} ${maiuscola(nome)}`;

  return {
    categorie,
    etichetta,
    opzioni: categorie.map((c) => ({ value: c.nome, label: etichetta(c.nome) })),
    // Risponde false se c'è già
    aggiungi: (nome, icona) => {
      if (categorie.some((c) => c.nome === nome)) return false;
      aggiornaImpostazioni({ categorie: [...categorie, { nome, icona: icona || ICONA_BASE }] });
      return true;
    },
    cambiaBudget: (nome, euro) => {
      const budget = Math.round(parseFloat(euro) * 100);
      aggiornaImpostazioni({
        categorie: categorie.map((c) =>
          c.nome === nome ? { ...c, budget: budget > 0 ? budget : undefined } : c,
        ),
      });
    },
    // Le sue spese passano alla categoria "nuova"
    elimina: (nome, nuova) => {
      riassegnaCategoria(nome, nuova);
      aggiornaImpostazioni({ categorie: categorie.filter((c) => c.nome !== nome) });
    },
  };
}
