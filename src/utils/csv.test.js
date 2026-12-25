import { leggiCentesimi, leggiCsv, leggiData, scriviCsv } from './csv';

const PERSONE = [
  { id: 'a', nome: 'Anna' },
  { id: 'b', nome: 'Bruno' },
  { id: 'c', nome: 'Carla', eliminato: true },
];
const nomeDi = (id) => {
  const p = PERSONE.find((x) => x.id === id);
  return p.nome + (p.eliminato ? ' (eliminato)' : '');
};
const leggi = (testo, spese = []) =>
  leggiCsv(testo, { persone: PERSONE, utenteId: 'a', categorie: ['spesa', 'altro'], spese });

const SPESE = [
  { descrizione: '=Pane; "buono",\ne vino', centesimi: 123456, divisione: 'percentuale', percentuale: 0 },
  {
    descrizione: 'Cena',
    partecipantiId: ['b', 'a', 'c'],
    pagatoreId: 'b',
    divisione: 'equa',
    ricorrente: true,
  },
  { descrizione: 'Libro', partecipantiId: ['a'], divisione: 'tutto_mio' },
  { descrizione: 'Saldo debito', categoria: 'saldo', tipo: 'saldo', divisione: 'tutto_altro' },
].map((s) => ({
  data: '2026-12-05',
  centesimi: 1000,
  categoria: 'spesa',
  pagatoreId: 'a',
  partecipantiId: ['a', 'b'],
  percentuale: 50,
  ricorrente: false,
  ...s,
}));

test('ciò che si esporta si importa identico', () => {
  expect(leggi(scriviCsv(SPESE, nomeDi))).toEqual({ nuove: SPESE, giaPresenti: 0, illeggibili: 0 });
});

test('le spese già presenti si saltano, ma due uguali nello stesso giorno restano due', () => {
  const csv = scriviCsv([SPESE[1], SPESE[1]], nomeDi);
  expect(leggi(csv, [SPESE[1]])).toMatchObject({ nuove: [SPESE[1]], giaPresenti: 1 });
  expect(leggi(csv, [SPESE[1], SPESE[1]])).toMatchObject({ nuove: [], giaPresenti: 2 });
});

test('un estratto conto: solo le uscite, divise tra tutti, pagate da chi importa', () => {
  const csv =
    'Data operazione,Causale,Importo\r\n05/12/2026,Supermercato,"-1.234,50"\r\n06/12/2026,Stipendio,"2.000,00"\r\nTotale,,x\r\n';
  const { nuove, illeggibili } = leggi(csv);
  expect(nuove).toMatchObject([
    {
      descrizione: 'Supermercato',
      centesimi: 123450,
      pagatoreId: 'a',
      partecipantiId: ['a', 'b'],
      categoria: 'altro',
    },
  ]);
  expect(illeggibili).toBe(1);
});

test.each(['', 'ciao', 'Nome;Cognome\nAnna;Rossi'])('rifiuta un file senza le colonne giuste', (testo) => {
  expect(() => leggi(testo)).toThrow('Servono almeno');
});

test.each([
  ['1.234,56', 123456],
  ['1,234.56', 123456],
  ['12,5', 1250],
  ['12.50 €', 1250],
  ['1.234', 123400],
  ['-7', -700],
  ['1,15', 115],
  ['0', null],
  ['abc', null],
  ['', null],
])('importo "%s"', (testo, atteso) => expect(leggiCentesimi(testo)).toBe(atteso));

test.each([
  ['2026-12-05', '2026-12-05'],
  ['5/12/2026', '2026-12-05'],
  ['05.12.2026 10:30', '2026-12-05'],
  ['30/02/2026', null],
  ['ieri', null],
])('data "%s"', (testo, attesa) => expect(leggiData(testo)).toBe(attesa));
