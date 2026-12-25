import {
  cadeIl,
  calcolaAttesi,
  calcolaQuote,
  calcolaBilancio,
  completataIl,
  periodo,
  formattaImporto,
  haContiAperti,
  isSaldo,
  formattaData,
  raggruppaPerMese,
  getAttivitaPerData,
} from './helpers';

const UTENTI = [
  { nome: 'Anna', id: '1' },
  { nome: 'Bruno', id: '2' },
];

// --- calcolaQuote ---

describe('calcolaQuote', () => {
  test('divisione metà — importo pari', () => {
    const quote = calcolaQuote(100, 'Anna', 'Bruno', 'metà');
    expect(quote['Anna']).toBe(50);
    expect(quote['Bruno']).toBe(50);
  });

  test('divisione metà — importo dispari', () => {
    const quote = calcolaQuote(85.5, 'Anna', 'Bruno', 'metà');
    expect(quote['Anna']).toBe(42.75);
    expect(quote['Bruno']).toBe(42.75);
  });

  test('tutto_mio — tutto a carico di chi paga', () => {
    const quote = calcolaQuote(200, 'Bruno', 'Anna', 'tutto_mio');
    expect(quote['Bruno']).toBe(200);
    expect(quote['Anna']).toBe(0);
  });

  test('tutto_altro — tutto a carico dell altro', () => {
    const quote = calcolaQuote(200, 'Anna', 'Bruno', 'tutto_altro');
    expect(quote['Anna']).toBe(0);
    expect(quote['Bruno']).toBe(200);
  });

  test('percentuale — 70% a Anna', () => {
    const quote = calcolaQuote(100, 'Anna', 'Bruno', 'percentuale', 70);
    expect(quote['Anna']).toBe(70);
    expect(quote['Bruno']).toBe(30);
  });

  test('percentuale — 0% al pagatore', () => {
    const quote = calcolaQuote(100, 'Bruno', 'Anna', 'percentuale', 0);
    expect(quote['Bruno']).toBe(0);
    expect(quote['Anna']).toBe(100);
  });

  test('divisione sconosciuta — fallback a metà', () => {
    const quote = calcolaQuote(100, 'Anna', 'Bruno', 'sconosciuta');
    expect(quote['Anna']).toBe(50);
    expect(quote['Bruno']).toBe(50);
  });
});

// --- calcolaBilancio ---

describe('calcolaBilancio', () => {
  test('nessuna spesa — importo debito zero', () => {
    const bilancio = calcolaBilancio([], UTENTI);
    expect(bilancio.importoDebito).toBe(0);
  });

  test('una spesa metà — Bruno deve metà a Anna', () => {
    const spese = [
      { importo: 100, pagatore: 'Anna', altroUtente: 'Bruno', divisione: 'metà', percentuale: 50 },
    ];
    const bilancio = calcolaBilancio(spese, UTENTI);
    expect(bilancio.debitore).toBe('Bruno');
    expect(bilancio.creditore).toBe('Anna');
    expect(bilancio.importoDebito).toBe(50);
  });

  test('due spese uguali da pagatori diversi — in pari', () => {
    const spese = [
      { importo: 100, pagatore: 'Anna', altroUtente: 'Bruno', divisione: 'metà', percentuale: 50 },
      { importo: 100, pagatore: 'Bruno', altroUtente: 'Anna', divisione: 'metà', percentuale: 50 },
    ];
    const bilancio = calcolaBilancio(spese, UTENTI);
    expect(bilancio.importoDebito).toBeCloseTo(0);
  });

  test('spesa tutto_altro — debitore è chi ha pagato', () => {
    const spese = [
      { importo: 80, pagatore: 'Anna', altroUtente: 'Bruno', divisione: 'tutto_altro', percentuale: 100 },
    ];
    const bilancio = calcolaBilancio(spese, UTENTI);
    expect(bilancio.debitore).toBe('Bruno');
    expect(bilancio.importoDebito).toBe(80);
  });

  test('compensazione incrociata — debiti si sottraggono', () => {
    const spese = [
      { importo: 100, pagatore: 'Anna', altroUtente: 'Bruno', divisione: 'metà', percentuale: 50 },
      { importo: 40, pagatore: 'Bruno', altroUtente: 'Anna', divisione: 'metà', percentuale: 50 },
    ];
    // Bruno deve 50 a Anna, Anna deve 20 a Bruno → Bruno deve 30 netto
    const bilancio = calcolaBilancio(spese, UTENTI);
    expect(bilancio.debitore).toBe('Bruno');
    expect(bilancio.importoDebito).toBeCloseTo(30);
  });
});

test('percentuale 0 — tutto a carico dell altro', () => {
  const spese = [
    { importo: 100, pagatore: 'Anna', altroUtente: 'Bruno', divisione: 'percentuale', percentuale: 0 },
  ];
  expect(calcolaBilancio(spese, UTENTI)).toMatchObject({ debitore: 'Bruno', importoDebito: 100 });
});

test('haContiAperti — finché il debito non è saldato', () => {
  const spesa = { importo: 100, pagatore: 'Anna', altroUtente: 'Bruno', divisione: 'metà' };
  const saldo = {
    importo: 50,
    pagatore: 'Bruno',
    altroUtente: 'Anna',
    divisione: 'tutto_altro',
    tipo: 'saldo',
  };
  const utenti = [...UTENTI, { nome: 'Carla', id: '3' }];
  expect(['Anna', 'Bruno', 'Carla'].map((n) => haContiAperti([spesa], utenti, n))).toEqual([
    true,
    true,
    false,
  ]);
  expect(haContiAperti([spesa, saldo], utenti, 'Bruno')).toBe(false);
});

test('isSaldo riconosce i pareggi, anche quelli senza tipo', () => {
  expect(isSaldo({ tipo: 'saldo' })).toBe(true);
  expect(isSaldo({ categoria: 'saldo' })).toBe(true);
  expect(isSaldo({ categoria: 'spesa' })).toBe(false);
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

describe('completataIl', () => {
  const OGGI = '2026-12-25';
  const fatta = (task, storico, data) =>
    completataIl({ id: 'a', completato: false, ...task }, storico, data, OGGI);

  test('giornaliera — solo nel giorno in cui è stata fatta', () => {
    const task = { frequenza: 'giornaliera', completato: true };
    const storico = [
      { taskId: 'a', data: OGGI },
      { taskId: 'a', data: '2026-12-22' },
      { taskId: 'b', data: '2026-12-23' },
    ];
    const giorni = ['2026-12-22', '2026-12-23', '2026-12-24', OGGI, '2026-12-26'];
    expect(giorni.map((d) => fatta(task, storico, d))).toEqual([true, false, false, true, false]);
  });

  test('settimanale del lunedì fatta di mercoledì — vale per quella settimana', () => {
    const task = { frequenza: 'settimanale', giornoSettimana: 1 };
    const storico = [{ taskId: 'a', data: '2026-12-16' }];
    expect(['2026-12-07', '2026-12-14', '2026-12-21'].map((d) => fatta(task, storico, d))).toEqual([
      false,
      true,
      false,
    ]);
  });
});

// --- formattaImporto ---

describe('formattaImporto', () => {
  test('formatta zero', () => {
    expect(formattaImporto(0)).toContain('0');
  });

  test('contiene il simbolo euro', () => {
    expect(formattaImporto(100)).toContain('€');
  });

  test('formatta decimali', () => {
    expect(formattaImporto(85.5)).toContain('85');
  });
});

// --- casi con più persone e dati vecchi ---

describe('più di due persone', () => {
  const TRE = ['Anna', 'Bruno', 'Carla'];
  const utenti = TRE.map((nome) => ({ id: nome, nome }));
  const quote = (divisione, perc) => calcolaQuote(90, 'Anna', TRE, divisione, perc);

  test('ogni divisione distribuisce tutto l’importo', () => {
    expect(quote('equa')).toEqual({ Anna: 30, Bruno: 30, Carla: 30 });
    expect(quote('tutto_mio')).toEqual({ Anna: 90, Bruno: 0, Carla: 0 });
    expect(quote('tutto_altro')).toEqual({ Anna: 0, Bruno: 45, Carla: 45 });
    expect(quote('percentuale', 50)).toEqual({ Anna: 45, Bruno: 22.5, Carla: 22.5 });
  });

  test('il bilancio elenca un debito per ognuno', () => {
    const spesa = { importo: 90, pagatore: 'Anna', partecipanti: TRE, divisione: 'equa' };
    const { tuttiDebiti } = calcolaBilancio([spesa], utenti);
    expect(tuttiDebiti).toHaveLength(2);
    expect(tuttiDebiti).toContainEqual({ debitore: 'Bruno', creditore: 'Anna', importo: 30 });
    expect(tuttiDebiti).toContainEqual({ debitore: 'Carla', creditore: 'Anna', importo: 30 });
  });
});

test('una spesa vecchia senza partecipanti si divide con l’altra persona', () => {
  expect(calcolaBilancio([{ importo: 10, pagatore: 'Anna' }], UTENTI)).toMatchObject({
    debitore: 'Bruno',
    importoDebito: 5,
  });
  expect(calcolaBilancio([{ importo: 10, pagatore: 'Anna' }], [UTENTI[0]]).tuttiDebiti).toEqual([]);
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
