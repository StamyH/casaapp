import { calcolaAttesi, calcolaQuote, calcolaBilancio, formattaImporto, haContiAperti, isSaldo } from './helpers';

const UTENTI = [{ nome: 'Anna', id: '1' }, { nome: 'Bruno', id: '2' }];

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
      { importo: 100, pagatore: 'Anna', altroUtente: 'Bruno', divisione: 'metà', percentuale: 50 }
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
      { importo: 80, pagatore: 'Anna', altroUtente: 'Bruno', divisione: 'tutto_altro', percentuale: 100 }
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
  const saldo = { importo: 50, pagatore: 'Bruno', altroUtente: 'Anna', divisione: 'tutto_altro', tipo: 'saldo' };
  const utenti = [...UTENTI, { nome: 'Carla', id: '3' }];
  expect(['Anna', 'Bruno', 'Carla'].map(n => haContiAperti([spesa], utenti, n))).toEqual([true, true, false]);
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
