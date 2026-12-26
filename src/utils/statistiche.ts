import type { Attivita, Completamento, Spesa } from '../tipi';
import { calcolaAttesi, calcolaQuote, formatoData, giorno, isSaldo } from './helpers';

// I mesi sono testi AAAA-MM, come l'inizio delle date

export const meseSpostato = (mese: string, quanti: number) => {
  const d = giorno(`${mese}-01`);
  return formatoData(new Date(d.getFullYear(), d.getMonth() + quanti, 1)).slice(0, 7);
};

export const delMese = <T extends { data: string }>(voci: T[], mese: string) =>
  voci.filter((v) => v.data?.startsWith(mese));

// I saldi sono pareggi, non spese
export const speseDelMese = (spese: Spesa[], mese: string) => delMese(spese, mese).filter((s) => !isSaldo(s));

export const totale = (spese: Spesa[]) => spese.reduce((somma, s) => somma + s.centesimi, 0);

// Categoria e centesimi, dalla più costosa
export const perCategoria = (spese: Spesa[]) => {
  const totali: Record<string, number> = {};
  spese.forEach((s) => (totali[s.categoria] = (totali[s.categoria] ?? 0) + s.centesimi));
  return Object.entries(totali).sort(([, a], [, b]) => b - a);
};

// Quanto ha pagato una persona e qual è la sua parte
export const pagatoEQuota = (spese: Spesa[], id: string) => ({
  pagato: totale(spese.filter((s) => s.pagatoreId === id)),
  quota: spese.reduce((somma, s) => somma + (calcolaQuote(s)[id] ?? 0), 0),
});

// Le cinque attività fatte meno spesso di quanto si doveva
export const trascurate = (attivita: Attivita[], storico: Completamento[], mese: string, oggi: string) => {
  const fatte = delMese(storico, mese);
  const [anno, numero] = mese.split('-').map(Number);
  return attivita
    .map((task) => {
      const attesi = calcolaAttesi(task, anno, numero - 1, oggi);
      const effettivi = fatte.filter((c) => c.taskId === task.id).length;
      return { task, attesi, effettivi, tasso: Math.round((effettivi / attesi) * 100) };
    })
    .filter(({ attesi }) => attesi > 0)
    .sort((a, b) => a.tasso - b.tasso)
    .slice(0, 5);
};

// Spese e attività dei sei mesi che finiscono con quello indicato
export const andamento = (spese: Spesa[], storico: Completamento[], mese: string) =>
  [-5, -4, -3, -2, -1, 0].map((i) => {
    const m = meseSpostato(mese, i);
    return {
      mese: m,
      fatte: delMese(storico, m).length,
      centesimi: totale(speseDelMese(spese, m)),
    };
  });
