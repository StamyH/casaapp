import {
  cadeIl,
  calcolaAttesi,
  calcolaDebiti,
  calcolaQuote,
  completamentoDel,
  diTurno,
  etichettaData,
  formattaData,
  formattaImporto,
  getAttivitaPerData,
  haContiAperti,
  isSaldo,
  periodo,
  prossime,
  raggruppaPerMese,
  settimanaDi,
  settimaneDelMese,
} from './helpers';

const PERSONE = ['a', 'b', 'c'].map((id) => ({ id, nome: id.toUpperCase() }));
const spesa = (centesimi, pagatoreId, partecipantiId, divisione = 'metà', altro = {}) => ({
  centesimi,
  pagatoreId,
  partecipantiId,
  divisione,
  ...altro,
});

// --- soldi ---

test.each([
  ['metà', undefined, { a: 4275, b: 4275 }],
  ['tutto_mio', undefined, { a: 8550, b: 0 }],
  ['tutto_altro', undefined, { a: 0, b: 8550 }],
  ['percentuale', 70, { a: 5985, b: 2565 }],
  ['percentuale', 0, { a: 0, b: 8550 }],
  ['percentuale', undefined, { a: 4275, b: 4275 }],
  ['sconosciuta', undefined, { a: 4275, b: 4275 }],
])('quote in due — %s %s', (divisione, percentuale, attese) => {
  expect(calcolaQuote(spesa(8550, 'a', ['a', 'b'], divisione, { percentuale }))).toEqual(attese);
});

test.each([
  ['equa', { a: 3000, b: 3000, c: 3000 }],
  ['tutto_mio', { a: 9000, b: 0, c: 0 }],
  ['tutto_altro', { a: 0, b: 4500, c: 4500 }],
  ['percentuale', { a: 4500, b: 2250, c: 2250 }],
])('quote in tre — %s', (divisione, attese) => {
  expect(calcolaQuote(spesa(9000, 'a', ['a', 'b', 'c'], divisione))).toEqual(attese);
});

test.each([
  ['nessuna spesa', [], []],
  ['una spesa a metà', [spesa(10000, 'a', ['a', 'b'])], [['b', 'a', 5000]]],
  ['spesa solo sua', [spesa(10000, 'a', ['a'], 'tutto_mio')], []],
  ['due uguali incrociate', [spesa(10000, 'a', ['a', 'b']), spesa(10000, 'b', ['b', 'a'])], []],
  ['si sottraggono', [spesa(10000, 'a', ['a', 'b']), spesa(4000, 'b', ['b', 'a'])], [['b', 'a', 3000]]],
  [
    'mezzi centesimi non si perdono',
    [spesa(1, 'a', ['a', 'b']), spesa(1, 'a', ['a', 'b']), spesa(4, 'a', ['a', 'b'])],
    [['b', 'a', 3]],
  ],
])('debiti — %s', (_, spese, attesi) => {
  expect(calcolaDebiti(spese, PERSONE).map((d) => [d.debitoreId, d.creditoreId, d.centesimi])).toEqual(
    attesi,
  );
});

test('debiti — in tre, uno per ognuno', () => {
  const debiti = calcolaDebiti([spesa(9000, 'a', ['a', 'b', 'c'])], PERSONE);
  expect(debiti).toHaveLength(2);
  expect(debiti).toContainEqual({ debitoreId: 'b', creditoreId: 'a', centesimi: 3000 });
  expect(debiti).toContainEqual({ debitoreId: 'c', creditoreId: 'a', centesimi: 3000 });
});

test('un debito verso chi è stato eliminato si vede', () => {
  const persone = [PERSONE[0], { ...PERSONE[1], eliminato: true }];
  expect(calcolaDebiti([spesa(1000, 'a', ['a', 'b'])], persone)).toHaveLength(1);
});

test('haContiAperti — finché il debito non è saldato', () => {
  const comune = spesa(10000, 'a', ['a', 'b']);
  const saldo = spesa(5000, 'b', ['b', 'a'], 'tutto_altro', { tipo: 'saldo' });
  expect(['a', 'b', 'c'].map((id) => haContiAperti([comune], PERSONE, id))).toEqual([true, true, false]);
  expect(haContiAperti([comune, saldo], PERSONE, 'b')).toBe(false);
});

test('una categoria chiamata "saldo" non è un pareggio', () => {
  expect(isSaldo({ tipo: 'saldo' })).toBe(true);
  expect(isSaldo({ categoria: 'saldo' })).toBe(false);
});

test('i centesimi si mostrano in euro', () => {
  expect([0, 8550, 123456.4].map(formattaImporto)).toEqual(['0,00\u00a0€', '85,50\u00a0€', '1234,56\u00a0€']);
});

// --- calcolaAttesi ---

describe('calcolaAttesi', () => {
  const attesi = (task, oggi = '2026-03-31') => calcolaAttesi(task, 2026, 2, oggi);

  test('giornaliera — tutto marzo, anche con il cambio dell ora', () => {
    expect(attesi({ frequenza: 'giornaliera' })).toBe(31);
  });

  test('giornaliera — mese in corso, solo fino a oggi', () => {
    expect(attesi({ frequenza: 'giornaliera' }, '2026-03-10')).toBe(10);
  });

  test('settimanale — i lunedì di marzo', () => {
    expect(attesi({ frequenza: 'settimanale', giornoSettimana: 1 })).toBe(5);
  });

  test('finita prima del mese — nessuna', () => {
    expect(attesi({ frequenza: 'giornaliera', dataFine: '2026-02-20' })).toBe(0);
  });
});

// --- attività e giorni ---

describe('cadeIl', () => {
  const mensile = { frequenza: 'mensile', giornoMese: 31 };

  test('mensile del 31 — nei mesi corti cade l ultimo giorno', () => {
    expect(['2026-11-30', '2027-02-28', '2028-02-29', '2026-12-31'].every((d) => cadeIl(mensile, d))).toBe(
      true,
    );
    expect(['2026-12-30', '2028-02-28'].some((d) => cadeIl(mensile, d))).toBe(false);
    expect(calcolaAttesi(mensile, 2026, 10, '2026-12-25')).toBe(1);
  });

  test('dopo la data di fine non cade più', () => {
    const task = { frequenza: 'giornaliera', dataFine: '2026-12-10' };
    expect(cadeIl(task, '2026-12-10')).toBe(true);
    expect(cadeIl(task, '2026-12-11')).toBe(false);
  });

  test('settimanale e a data specifica', () => {
    expect(cadeIl({ frequenza: 'settimanale', giornoSettimana: 0 }, '2026-12-27')).toBe(true);
    expect(cadeIl({ frequenza: 'specifica', dataSpecifica: '2026-12-27' }, '2026-12-28')).toBe(false);
  });
});

test('periodo — giorno, lunedì, mese o unica', () => {
  expect(periodo('giornaliera', '2027-01-03')).toBe('2027-01-03');
  expect(periodo('settimanale', '2027-01-03')).toBe('2026-12-28');
  expect(periodo('settimanale', '2026-12-28')).toBe('2026-12-28');
  expect(periodo('mensile', '2027-01-03')).toBe('2027-01');
  expect(periodo('specifica', '2027-01-03')).toBe('unica');
});

describe('completamentoDel', () => {
  const storico = ['2026-12-16', '2026-12-25'].map((data) => ({ id: data, taskId: 'a', data }));
  const fatte = (frequenza, giorni) =>
    giorni.map((d) => completamentoDel({ id: 'a', frequenza }, storico, d)?.id ?? null);

  test('giornaliera — solo nel giorno in cui è stata fatta', () => {
    expect(fatte('giornaliera', ['2026-12-24', '2026-12-25', '2026-12-26'])).toEqual([
      null,
      '2026-12-25',
      null,
    ]);
  });

  test('settimanale — vale per tutta la settimana', () => {
    expect(fatte('settimanale', ['2026-12-07', '2026-12-14', '2026-12-28'])).toEqual([
      null,
      '2026-12-16',
      null,
    ]);
  });

  test('a data specifica — una volta per sempre, e solo la sua', () => {
    expect(fatte('specifica', ['2027-05-01'])).toEqual(['2026-12-25']);
    expect(completamentoDel({ id: 'b', frequenza: 'specifica' }, storico, '2026-12-25')).toBeUndefined();
  });
});

test('date e mesi sono in italiano', () => {
  expect(formattaData('2026-12-05')).toBe('05 dic 2026');
  const spese = [{ data: '2026-12-31' }, { data: '2027-01-01' }, { data: '2026-12-01' }];
  expect(Object.entries(raggruppaPerMese(spese)).map(([m, s]) => [m, s.length])).toEqual([
    ['dicembre 2026', 2],
    ['gennaio 2027', 1],
  ]);
});

test('un’attività a data specifica scaduta si vede solo se fatta', () => {
  const task = { id: 1, frequenza: 'specifica', dataSpecifica: '2020-01-01', completato: false };
  expect(getAttivitaPerData([task], '2020-01-01')).toEqual([]);
  expect(getAttivitaPerData([{ ...task, completato: true }], '2020-01-01')).toHaveLength(1);
  expect(calcolaAttesi(task, 2020, 0, '2026-12-25')).toBe(1);
  expect(calcolaAttesi(task, 2020, 1, '2026-12-25')).toBe(0);
});

describe('diTurno', () => {
  const task = { id: 't', frequenza: 'giornaliera', aTurno: true };
  const fatta = (utenteId, data) => ({ taskId: 't', utenteId, data });
  const tocca = (storico, persone = PERSONE) => diTurno(task, storico, persone, '2026-12-25');

  test('parte dalla prima persona e poi va avanti, ricominciando dall’ultima', () => {
    expect(tocca([])).toBe('a');
    expect(tocca([fatta('a', '2026-12-24')])).toBe('b');
    expect(tocca([fatta('a', '2026-12-23'), fatta('c', '2026-12-24')])).toBe('a');
  });

  test('se nessuno la fa resta alla stessa persona, e il giorno in cui è fatta mostra chi l’ha fatta', () => {
    expect(tocca([fatta('a', '2026-12-01')])).toBe('b');
    expect(tocca([fatta('a', '2026-12-24'), fatta('c', '2026-12-25')])).toBe('c');
  });

  test('chi non c’è più non blocca il turno', () => {
    expect(tocca([fatta('andata via', '2026-12-24')])).toBe('a');
    expect(tocca([], [])).toBe(null);
    const senzaB = PERSONE.map((p) => (p.id === 'b' ? { ...p, eliminato: true } : p));
    expect(tocca([fatta('b', '2026-12-24')], senzaB)).toBe('c');
    expect(tocca([fatta('a', '2026-12-24')], senzaB)).toBe('c');
  });
});

test('la settimana comincia dal giorno scelto, anche a cavallo dell’anno', () => {
  expect(settimanaDi('2026-12-31')).toEqual([
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
    '2027-01-03',
  ]);
  expect(settimanaDi('2026-12-31', 0)[0]).toBe('2026-12-27');
});

test('il calendario mostra solo settimane intere che toccano il mese', () => {
  const dicembre = settimaneDelMese('2026-12');
  expect([dicembre.length, dicembre[0], dicembre.at(-1)]).toEqual([35, '2026-11-30', '2027-01-03']);
  expect(settimaneDelMese('2026-08')).toHaveLength(42); // il 31 è lunedì
  expect(settimaneDelMese('2027-02')).toHaveLength(28); // comincia di lunedì
});

test('le prossime attività: tre, in ordine, senza quelle di oggi', () => {
  const task = (id, giornoMese) => ({ id, frequenza: 'mensile', giornoMese });
  const passata = { id: 'x', frequenza: 'specifica', dataSpecifica: '2026-12-01' };
  const attivita = [task('a', 20), task('b', 14), task('c', 15), task('d', 16), task('e', 31), passata];
  const trovate = prossime(attivita, '2026-12-15');
  expect(trovate.map((t) => [t.id, etichettaData(t.data, '2026-12-15')])).toEqual([
    ['d', 'domani'],
    ['a', 'dom'],
    ['e', '31 dic'],
  ]);
});
