import type { Spesa } from '../tipi';

const chiave = (anno: number, mese: number) => `${anno}-${String(mese).padStart(2, '0')}`;

const spostaMese = (meseKey: string, n: number) => {
  const [anno, mese] = meseKey.split('-').map(Number);
  const d = new Date(anno, mese - 1 + n, 1);
  return chiave(d.getFullYear(), d.getMonth() + 1);
};

const stessaSerie = (a: Spesa, b: Spesa) =>
  a.descrizione === b.descrizione && a.categoria === b.categoria && a.pagatoreId === b.pagatoreId;

// Copia nel mese indicato, nello stesso giorno. Se il mese è troppo corto cade l'ultimo
// giorno, e giornoRicorrenza ricorda quello originale per i mesi dopo. La foto resta alla prima.
function copiaNelMese({ giornoRicorrenza, foto: _, ...spesa }: Spesa, meseKey: string): Spesa {
  const [anno, mese] = meseKey.split('-').map(Number);
  const ultimo = new Date(anno, mese, 0).getDate();
  const giorno = giornoRicorrenza ?? Number(spesa.data.slice(8));
  return {
    ...spesa,
    id: crypto.randomUUID(),
    data: `${meseKey}-${String(Math.min(giorno, ultimo)).padStart(2, '0')}`,
    ...(giorno > ultimo && { giornoRicorrenza: giorno }),
  };
}

// Le spese ricorrenti da creare dopo ultimoMese e fino a meseCorrente ('AAAA-MM').
// Ogni mese copia quelle del precedente: eliminare l'ultima copia ferma la serie.
export function ricorrentiMancanti(spese: Spesa[], ultimoMese: string | null, meseCorrente: string) {
  const nuove: Spesa[] = [];
  let precedente = ultimoMese || spostaMese(meseCorrente, -1);
  while (precedente < meseCorrente) {
    const daCopiare = precedente;
    const mese = spostaMese(precedente, 1);
    const tutte = [...spese, ...nuove].filter((s) => s.ricorrente && s.data);
    const presenti = tutte.filter((s) => s.data.startsWith(mese));
    tutte
      .filter((s) => s.data.startsWith(daCopiare) && !presenti.some((p) => stessaSerie(p, s)))
      .forEach((s) => nuove.push(copiaNelMese(s, mese)));
    precedente = mese;
  }
  return nuove;
}
