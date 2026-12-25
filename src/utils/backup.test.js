import { aggiornaDati, creaBackup, leggiBackup, ripristinaBackup } from './backup';

const UTENTE = { id: 'u_a', nome: 'Anna' };
const SPESA = {
  id: '1',
  descrizione: 'Pane',
  importo: 3.5,
  data: '2026-12-01',
  categoria: 'spesa',
  pagatore: 'Anna',
};

const TASK = { id: '1', titolo: 'Piatti', frequenza: 'giornaliera', assegnato: 'Anna' };

const DATI_V1 = {
  casaapp_utenti: JSON.stringify([UTENTE]),
  casaapp_utente: 'u_a',
  casaapp_spese: JSON.stringify([SPESA]),
  casaapp_attivita: JSON.stringify([TASK]),
  casaapp_storico_attivita: '[]',
  casaapp_impostazioni: JSON.stringify({ nomeCasa: 'Casa', categorie: [{ nome: 'spesa', icona: '🛒' }] }),
  casaapp_ultimo_reset: '2026-12-25',
  casaapp_ultima_espansione_ricorrenti: '2026-12',
};

const SPESA_2 = {
  id: '1',
  descrizione: 'Pane',
  data: '2026-12-01',
  categoria: 'spesa',
  centesimi: 350,
  pagatoreId: 'u_a',
  partecipantiId: ['u_a'],
};
const TASK_2 = { id: '1', titolo: 'Piatti', frequenza: 'giornaliera', assegnatoId: 'u_a' };
const DATI = {
  casaapp_versione: '2',
  casaapp_utenti: DATI_V1.casaapp_utenti,
  casaapp_utente: 'u_a',
  casaapp_spese: JSON.stringify([SPESA_2]),
  casaapp_attivita: JSON.stringify([TASK_2]),
  casaapp_storico_attivita: '[]',
  casaapp_lista: JSON.stringify([{ id: '1', nome: 'Latte', presa: false }]),
  casaapp_impostazioni: DATI_V1.casaapp_impostazioni,
  casaapp_ultima_espansione_ricorrenti: '2026-12',
};

const salvati = () => Object.fromEntries(Object.keys(DATI).map((k) => [k, localStorage.getItem(k)]));
const file = (dati, versione = 1) =>
  JSON.stringify({
    versione,
    esportato: '2026-12-25T10:00:00Z',
    dati: { casaapp_utenti: [UTENTE], ...dati },
  });
const riempi = (dati) => {
  localStorage.clear();
  Object.entries(dati).forEach(([k, v]) => localStorage.setItem(k, v));
};

beforeEach(() => riempi(DATI));

test('andata e ritorno: ogni chiave torna identica', async () => {
  const testo = JSON.stringify(await creaBackup());
  localStorage.clear();
  await ripristinaBackup(leggiBackup(testo));
  expect(salvati()).toEqual(DATI);
});

test('le chiavi assenti dal telefono restano fuori dal backup', async () => {
  localStorage.removeItem('casaapp_utente');
  expect((await creaBackup()).dati).not.toHaveProperty('casaapp_utente');
});

test.each([
  ['non JSON', 'ciao'],
  ['null', 'null'],
  ['vuoto', '{}'],
  ['senza persone', file({ casaapp_utenti: undefined, casaapp_spese: [] })],
  ['versione futura', file({}, 3)],
  ['versione inventata', file({}, 'constructor')],
  ['centesimi con la virgola', file({ casaapp_spese: [{ ...SPESA_2, centesimi: 3.5 }] }, 2)],
  ['spesa di nessuno', file({ casaapp_spese: [{ ...SPESA_2, partecipantiId: [] }] }, 2)],
  ['spunta senza attività', file({ casaapp_storico_attivita: [{ id: '1', data: '2026-12-01' }] }, 2)],
  ['solo persone eliminate', file({ casaapp_utenti: [{ ...UTENTE, eliminato: true }] }, 2)],
  ['spese non elenco', file({ casaapp_spese: {} })],
  ['importo non numerico', file({ casaapp_spese: [{ ...SPESA, importo: '3' }] })],
  ['data sbagliata', file({ casaapp_spese: [{ ...SPESA, data: '01/12/2026' }] })],
  ['spesa senza descrizione', file({ casaapp_spese: [{ ...SPESA, descrizione: undefined }] })],
  [
    'colore con altro codice',
    file({ casaapp_utenti: [{ ...UTENTE, coloreAvatar: 'red; background: url(//x)' }] }),
  ],
  ['utente senza nome', file({ casaapp_utenti: [{ id: 'u_a' }] })],
  ['attività senza titolo', file({ casaapp_attivita: [{ ...TASK, titolo: undefined }] })],
  ['data impossibile', file({ casaapp_spese: [{ ...SPESA, data: '2026-02-30' }] })],
  ['spesa senza id', file({ casaapp_spese: [{ ...SPESA, id: undefined }] })],
  ['spesa senza pagatore', file({ casaapp_spese: [{ ...SPESA, pagatore: undefined }] })],
  ['partecipanti numerici', file({ casaapp_spese: [{ ...SPESA, partecipanti: 5 }] })],
  ['partecipanti in un testo', file({ casaapp_spese: [{ ...SPESA, partecipanti: 'Anna' }] })],
  ['partecipante senza nome', file({ casaapp_spese: [{ ...SPESA, partecipanti: [null] }] })],
  ['nessun utente', file({ casaapp_utenti: [] })],
  ['utenti con lo stesso id', file({ casaapp_utenti: [UTENTE, { ...UTENTE, nome: 'Bruno' }] })],
  ['attività senza id', file({ casaapp_attivita: [{ ...TASK, id: undefined }] })],
  ['attività senza assegnato', file({ casaapp_attivita: [{ ...TASK, assegnato: undefined }] })],
  ['frequenza sconosciuta', file({ casaapp_attivita: [{ ...TASK, frequenza: 'annuale' }] })],
  ['voce della lista senza nome', file({ casaapp_lista: [{ id: '1', presa: true }] })],
  ['budget non numerico', file({ casaapp_impostazioni: { categorie: [{ nome: 'spesa', budget: 'x' }] } })],
  ['turno non valido', file({ casaapp_attivita: [{ ...TASK_2, aTurno: 'sì' }] }, 2)],
  ['elemento nullo', file({ casaapp_attivita: [null] })],
  ['categorie non elenco', file({ casaapp_impostazioni: { categorie: 'spesa' } })],
  ['reset non testo', file({ casaapp_ultimo_reset: 5 })],
])('rifiuta un file con %s', (_, testo) => {
  expect(() => leggiBackup(testo)).toThrow('File non valido o corrotto.');
});

test('se una scrittura fallisce tornano i dati di prima', async () => {
  const backup = leggiBackup(file({ casaapp_utenti: [{ id: 'u_b', nome: 'Bruno' }], casaapp_spese: [] }));
  const originale = Storage.prototype.setItem;
  let scritture = 0;
  const spia = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (k, v) {
    if (++scritture === 2) throw new Error('memoria piena');
    originale.call(this, k, v);
  });
  await expect(ripristinaBackup(backup)).rejects.toThrow('memoria piena');
  spia.mockRestore();
  expect(salvati()).toEqual(DATI);
});

test('accetta una spesa con la data svuotata: il modulo lo permette', () => {
  expect(() => leggiBackup(file({ casaapp_spese: [{ ...SPESA, data: '' }] }))).not.toThrow();
});

test('accetta id numerici e spese senza partecipanti, salvati dalle prime versioni', () => {
  expect(() =>
    leggiBackup(file({ casaapp_spese: [{ ...SPESA, id: 1 }], casaapp_attivita: [{ ...TASK, id: 1 }] })),
  ).not.toThrow();
});

test('all’avvio i dati vecchi si convertono una volta sola, e resta una copia', () => {
  riempi(DATI_V1);
  aggiornaDati();
  const convertiti = salvati();
  const letti = (dati) => ({
    ...dati,
    casaapp_spese: JSON.parse(dati.casaapp_spese),
    casaapp_attivita: JSON.parse(dati.casaapp_attivita),
  });
  expect(letti(convertiti)).toEqual({ ...letti(DATI), casaapp_lista: null });
  expect(JSON.parse(localStorage.getItem('casaapp_copia_v1'))).toEqual(DATI_V1);
  aggiornaDati();
  expect(salvati()).toEqual(convertiti);
});

test('una chiave illeggibile non ferma la conversione delle altre', () => {
  riempi({ ...DATI_V1, casaapp_attivita: '{rotto' });
  aggiornaDati();
  expect(JSON.parse(localStorage.getItem('casaapp_spese'))).toEqual([SPESA_2]);
  expect(JSON.parse(localStorage.getItem('casaapp_attivita'))).toEqual([]);
});

test('un telefono nuovo parte già con il formato di oggi', () => {
  riempi({});
  aggiornaDati();
  expect({ ...localStorage }).toEqual({ casaapp_versione: '2' });
});

test.each(['https://spia.example/x.jpg', 'data:image/svg+xml,<svg/>', 5])(
  'rifiuta una foto che non è un JPEG: %s',
  (f) => {
    const contenuto = JSON.stringify({ ...JSON.parse(file({}, 2)), foto: { 1: f } });
    expect(() => leggiBackup(contenuto)).toThrow('File non valido');
  },
);

test('una scheda rimasta alla versione vecchia non rompe i dati nuovi', () => {
  const tutto = () => Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)]);
  Object.entries(DATI_V1).forEach(([k, v]) => localStorage.setItem(k, v));
  aggiornaDati();
  const dopo = tutto();
  expect(dopo.length).toBeGreaterThan(5);
  // La scheda vecchia riscrive le sue liste, nel suo formato
  ['casaapp_spese', 'casaapp_attivita'].forEach((k) => localStorage.setItem(k, DATI_V1[k]));
  aggiornaDati();
  expect(tutto()).toEqual(dopo);
});
