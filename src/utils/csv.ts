import type { Divisione, Spesa, Utente } from '../tipi';
import { formatoData } from './helpers';

// Tra virgolette, e con un apostrofo se Excel la prenderebbe per una formula
const cella = (testo: string) => `"${testo.replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;

const INTESTAZIONE =
  'Data;Descrizione;Importo (€);Categoria;Pagatore;Divisione;Percentuale;Diviso con;Ricorrente';

export const scriviCsv = (spese: Spesa[], nomeDi: (id: string) => string) =>
  '\uFEFF' +
  [
    INTESTAZIONE,
    ...spese.map((s) =>
      [
        s.data,
        cella(s.descrizione),
        (s.centesimi / 100).toFixed(2).replace('.', ','),
        cella(s.categoria),
        cella(nomeDi(s.pagatoreId)),
        s.divisione,
        s.divisione === 'percentuale' ? s.percentuale : '',
        cella(
          s.partecipantiId
            .filter((id) => id !== s.pagatoreId)
            .map(nomeDi)
            .join(', '),
        ),
        s.ricorrente ? 'Sì' : 'No',
      ].join(';'),
    ),
  ].join('\n');

// Le celle di ogni riga, con le virgolette raddoppiate e gli a capo dentro le celle
function leggiRighe(testo: string) {
  const pulito = testo.replace(/^\uFEFF/, '');
  const prima = pulito.split(/\r?\n/, 1)[0];
  const separatore = [';', '\t', ','].find((s) => prima.includes(s)) ?? ';';
  const righe: string[][] = [[]];
  const celle = new RegExp(`(?:"((?:[^"]|"")*)"|([^${separatore}\\r\\n]*))(${separatore}|\\r?\\n|$)`, 'g');
  for (const [tutto, virgolette, semplice, fine] of pulito.matchAll(celle)) {
    if (!tutto) break;
    righe.at(-1)!.push((virgolette?.replace(/""/g, '"') ?? semplice).trim());
    if (fine !== separatore) righe.push([]);
  }
  return righe.filter((r) => r.some(Boolean));
}

export function leggiData(testo: string) {
  const [, a, m, g] = testo.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/) ?? [];
  const [, g2, m2, a2] = testo.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/) ?? [];
  const [anno, mese, giorno] = [a ?? a2, m ?? m2, g ?? g2].map(Number);
  const data = new Date(anno, mese - 1, giorno);
  return data.getMonth() === mese - 1 && data.getDate() === giorno ? formatoData(data) : null;
}

// "1.234,56", "1,234.56", "12,5", "1.234" (mille), "-12.50 €"
export function leggiCentesimi(testo: string) {
  const numero = testo.replace(/[€\s']/g, '').replace(/^EUR|EUR$/i, '');
  if (!/^[+-]?[\d.,]*\d$/.test(numero)) return null;
  const decimali = numero.match(/[.,](\d{1,2})$/)?.[1] ?? '';
  const intero = numero.slice(0, numero.length - (decimali ? decimali.length + 1 : 0)).replace(/[.,+]/g, '');
  const centesimi = Math.round(Number(`${intero || 0}.${decimali || 0}`) * 100);
  return Number.isFinite(centesimi) && centesimi !== 0 ? centesimi : null;
}

const NOMI: Record<string, string[]> = {
  data: ['data', 'data operazione', 'data contabile'],
  descrizione: ['descrizione', 'causale', 'operazione'],
  importo: ['importo', 'importo (€)', 'importo eur', 'euro'],
  categoria: ['categoria'],
  pagatore: ['pagatore', 'chi ha pagato'],
  divisione: ['divisione'],
  percentuale: ['percentuale'],
  divisoCon: ['diviso con'],
  ricorrente: ['ricorrente'],
};
const DIVISIONI = ['equa', 'metà', 'tutto_mio', 'tutto_altro', 'percentuale'];

type Casa = { persone: Utente[]; utenteId: string; categorie: string[]; spese: Spesa[] };

// Le spese da aggiungere, quante c'erano già e quante righe non si leggono
export function leggiCsv(testo: string, { persone, utenteId, categorie, spese }: Casa) {
  const [intestazione = [], ...righe] = leggiRighe(testo);
  const titoli = intestazione.map((t) => t.toLowerCase());
  const colonna = Object.fromEntries(
    Object.entries(NOMI).map(([campo, nomi]) => [campo, titoli.findIndex((t) => nomi.includes(t))]),
  );
  if ([colonna.data, colonna.descrizione, colonna.importo].includes(-1))
    throw new Error('Servono almeno le colonne Data, Descrizione e Importo.');

  const trova = (nome: string) =>
    persone.find((p) => p.nome.toLowerCase() === nome.replace(/ \(eliminato\)$/, '').toLowerCase())?.id;
  const attivi = persone.filter((p) => !p.eliminato).map((p) => p.id);
  const lette = righe.map((celle) => {
    const v = (campo: string) => celle[colonna[campo]] ?? '';
    const data = leggiData(v('data'));
    const centesimi = leggiCentesimi(v('importo'));
    if (!data || !centesimi) return null;
    const pagatoreId = trova(v('pagatore')) ?? utenteId;
    const altri =
      colonna.divisoCon === -1
        ? attivi
        : v('divisoCon')
            .split(', ')
            .map(trova)
            .filter((id) => id !== undefined);
    const partecipantiId = [...new Set([pagatoreId, ...altri])];
    const divisione = DIVISIONI.includes(v('divisione')) ? (v('divisione') as Divisione) : 'equa';
    const percentuale = Number(v('percentuale') || 50);
    return {
      data,
      centesimi,
      descrizione: v('descrizione').replace(/^'(?=[=+\-@])/, '') || 'Senza descrizione',
      categoria: categorie.find((c) => c.toLowerCase() === v('categoria').toLowerCase()) ?? categorie.at(-1)!,
      pagatoreId,
      partecipantiId,
      divisione: partecipantiId.length === 1 ? ('tutto_mio' as const) : divisione,
      percentuale: percentuale >= 0 && percentuale <= 100 ? percentuale : 50,
      ricorrente: v('ricorrente').toLowerCase() === 'sì',
      ...(v('categoria') === 'saldo' && { categoria: 'saldo', tipo: 'saldo' as const }),
    };
  });

  // Negli estratti conto le uscite sono negative: le entrate non sono spese
  const buone = lette.filter((s) => s !== null);
  const uscite = buone.some((s) => s.centesimi < 0) ? buone.filter((s) => s.centesimi < 0) : buone;
  const chiave = (s: Omit<Spesa, 'id'>) => [s.data, s.centesimi, s.descrizione, s.pagatoreId].join('|');
  const presenti = spese.map(chiave);
  const nuove = uscite
    .map((s) => ({ ...s, centesimi: Math.abs(s.centesimi) }))
    .filter((s) => {
      const i = presenti.indexOf(chiave(s));
      if (i >= 0) presenti.splice(i, 1); // due caffè uguali nello stesso giorno sono due spese
      return i < 0;
    });
  return { nuove, giaPresenti: uscite.length - nuove.length, illeggibili: lette.length - buone.length };
}
