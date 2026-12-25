import { converti } from './conversione';
import { calcolaDebiti, completamentoDel } from './helpers';

const UTENTI = [
  { id: 'u_a', nome: 'Anna' },
  { id: 'u_b', nome: 'Bruno' },
];
const converteSpese = (spese, altro = {}) =>
  converti({ casaapp_utenti: UTENTI, casaapp_spese: spese, ...altro });
const base = {
  id: 1,
  descrizione: 'Pane',
  importo: 10,
  data: '2026-12-01',
  categoria: 'spesa',
  pagatore: 'Anna',
};

test('nomi diventano id, euro diventano centesimi, il resto non cambia', () => {
  const vecchia = {
    ...base,
    importo: 1.15,
    altroUtente: 'Bruno',
    partecipanti: ['Anna', 'Bruno'],
    ricorrente: true,
  };
  expect(converteSpese([vecchia]).casaapp_spese).toEqual([
    {
      id: '1',
      descrizione: 'Pane',
      centesimi: 115,
      data: '2026-12-01',
      categoria: 'spesa',
      pagatoreId: 'u_a',
      partecipantiId: ['u_a', 'u_b'],
      ricorrente: true,
    },
  ]);
});

test.each([
  ['senza partecipanti: con l’altra persona', {}, ['u_a', 'u_b']],
  ['solo sua', { partecipanti: ['Anna'], altroUtente: '', divisione: 'tutto_mio' }, ['u_a']],
])('spesa %s', (_, campi, attesi) => {
  expect(converteSpese([{ ...base, ...campi }]).casaapp_spese[0].partecipantiId).toEqual(attesi);
});

test('un debito e il suo saldo restano in pari', () => {
  const { casaapp_spese, casaapp_utenti } = converteSpese([
    { ...base, importo: 33.33, divisione: 'metà' },
    {
      ...base,
      importo: 16.67,
      pagatore: 'Bruno',
      altroUtente: 'Anna',
      divisione: 'tutto_altro',
      categoria: 'saldo',
    },
  ]);
  expect(casaapp_spese[1].tipo).toBe('saldo');
  expect(calcolaDebiti(casaapp_spese, casaapp_utenti)).toEqual([]);
});

test('una categoria personale "saldo" resta una spesa normale', () => {
  const casaapp_impostazioni = { categorie: [{ nome: 'saldo' }] };
  const spese = [
    { ...base, categoria: 'saldo' },
    { ...base, categoria: 'saldo', descrizione: 'Saldo debito' },
  ];
  expect(converteSpese(spese, { casaapp_impostazioni }).casaapp_spese.map((s) => s.tipo)).toEqual([
    undefined,
    'saldo',
  ]);
});

test('un colore non valido si scarta', () => {
  const [persona] = converti({
    casaapp_utenti: [{ id: 'u_a', nome: 'Anna', coloreAvatar: 'url(//x)', coloreApp: '#5C6BC0' }],
  }).casaapp_utenti;
  expect(persona).toEqual({ id: 'u_a', nome: 'Anna', coloreApp: '#5C6BC0' });
});

test('chi manca dall’elenco torna come eliminato, o come persona se non c’era nessuno', () => {
  const spesa = { ...base, partecipanti: ['Anna', 'Carla'] };
  expect(converteSpese([spesa]).casaapp_utenti[2]).toMatchObject({ nome: 'Carla', eliminato: true });
  const soli = converti({ casaapp_spese: [spesa] }).casaapp_utenti;
  expect(soli.map((u) => [u.nome, u.eliminato])).toEqual([
    ['Anna', undefined],
    ['Carla', undefined],
  ]);
});

test('la spunta di oggi passa nello storico una volta sola', () => {
  const task = {
    id: 7,
    titolo: 'Piatti',
    frequenza: 'giornaliera',
    assegnato: 'entrambi',
    completato: true,
    completatoDa: 'Bruno',
  };
  const storico = { id: 'c', taskId: 7, taskTitolo: 'Piatti', completatoDa: 'Bruno', data: '2026-12-25' };
  const dati = { casaapp_utenti: UTENTI, casaapp_attivita: [task], casaapp_ultimo_reset: '2026-12-25' };

  const conStorico = converti({ ...dati, casaapp_storico_attivita: [storico] });
  expect(conStorico.casaapp_storico_attivita).toEqual([
    { id: 'c', taskId: '7', titolo: 'Piatti', utenteId: 'u_b', data: '2026-12-25' },
  ]);
  expect(conStorico.casaapp_attivita).toEqual([
    { id: '7', titolo: 'Piatti', frequenza: 'giornaliera', assegnatoId: null },
  ]);

  const senza = converti(dati);
  const fatta = (giorno) =>
    completamentoDel(senza.casaapp_attivita[0], senza.casaapp_storico_attivita, giorno)?.utenteId;
  expect([fatta('2026-12-25'), fatta('2026-12-26')]).toEqual(['u_b', undefined]);
});
