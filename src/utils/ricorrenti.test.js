import { ricorrentiMancanti } from './ricorrenti';

const spesa = (data, campi = {}) => ({
  id: data,
  descrizione: 'Affitto',
  centesimi: 80000,
  categoria: 'affitto',
  pagatoreId: 'a',
  ricorrente: true,
  data,
  ...campi,
});
const date = (...argomenti) => ricorrentiMancanti(...argomenti).map((s) => s.data);

test('recupera tutti i mesi saltati, nello stesso giorno', () => {
  expect(date([spesa('2026-09-20')], '2026-09', '2026-12')).toEqual([
    '2026-10-20',
    '2026-11-20',
    '2026-12-20',
  ]);
});

test('il 31 cade a fine mese e poi torna il 31', () => {
  expect(date([spesa('2027-01-31')], '2027-01', '2027-03')).toEqual(['2027-02-28', '2027-03-31']);
  // anche se l'app si apre una volta al mese
  const [febbraio] = ricorrentiMancanti([spesa('2027-01-31')], '2027-01', '2027-02');
  expect(febbraio.giornoRicorrenza).toBe(31);
  const [marzo] = ricorrentiMancanti([febbraio], '2027-02', '2027-03');
  expect(marzo.data).toBe('2027-03-31');
  expect(marzo).not.toHaveProperty('giornoRicorrenza');
});

test('la copia non eredita la foto dello scontrino', () => {
  const [copia] = ricorrentiMancanti([spesa('2026-11-05', { foto: true })], '2026-11', '2026-12');
  expect(copia).not.toHaveProperty('foto');
});

test('attraversa l’anno', () => {
  expect(date([spesa('2026-11-05')], '2026-11', '2027-01')).toEqual(['2026-12-05', '2027-01-05']);
});

test('non crea doppioni e dà un id nuovo a ogni copia', () => {
  expect(date([spesa('2026-11-05'), spesa('2026-12-07')], '2026-11', '2026-12')).toEqual([]);
  const ids = ricorrentiMancanti([spesa('2026-09-20')], '2026-09', '2026-12').map((s) => s.id);
  expect(new Set(ids).size).toBe(3);
});

test('la serie si ferma se la copia del mese prima è stata eliminata o non è più ricorrente', () => {
  expect(date([spesa('2026-10-05')], '2026-11', '2026-12')).toEqual([]);
  expect(
    date([spesa('2026-10-05'), spesa('2026-11-05', { ricorrente: false })], '2026-11', '2026-12'),
  ).toEqual([]);
});

test('senza un ultimo mese guarda solo il mese corrente', () => {
  expect(date([spesa('2026-08-05'), spesa('2026-11-05', { descrizione: 'Luce' })], null, '2026-12')).toEqual([
    '2026-12-05',
  ]);
});

test('mese già fatto, o orologio indietro: niente', () => {
  expect(date([spesa('2026-11-05')], '2026-12', '2026-12')).toEqual([]);
  expect(date([spesa('2026-11-05')], '2027-01', '2026-12')).toEqual([]);
});

test('ignora le spese senza data', () => {
  expect(date([spesa('')], '2026-11', '2026-12')).toEqual([]);
});
