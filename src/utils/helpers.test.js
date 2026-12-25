import { calcolaAttesi, calcolaQuote, calcolaBilancio, formattaImporto, isSaldo } from './helpers';

const UTENTI = [{ nome: 'Riccardo', id: '1' }, { nome: 'Federico', id: '2' }];

// --- calcolaQuote ---

describe('calcolaQuote', () => {
  test('divisione metà — importo pari', () => {
    const quote = calcolaQuote(100, 'Riccardo', 'Federico', 'metà');
    expect(quote['Riccardo']).toBe(50);
    expect(quote['Federico']).toBe(50);
  });

  test('divisione metà — importo dispari', () => {
    const quote = calcolaQuote(85.5, 'Riccardo', 'Federico', 'metà');
    expect(quote['Riccardo']).toBe(42.75);
    expect(quote['Federico']).toBe(42.75);
  });

  test('tutto_mio — tutto a carico di chi paga', () => {
    const quote = calcolaQuote(200, 'Federico', 'Riccardo', 'tutto_mio');
    expect(quote['Federico']).toBe(200);
    expect(quote['Riccardo']).toBe(0);
  });

  test('tutto_altro — tutto a carico dell altro', () => {
    const quote = calcolaQuote(200, 'Riccardo', 'Federico', 'tutto_altro');
    expect(quote['Riccardo']).toBe(0);
    expect(quote['Federico']).toBe(200);
  });

  test('percentuale — 70% a Riccardo', () => {
    const quote = calcolaQuote(100, 'Riccardo', 'Federico', 'percentuale', 70);
    expect(quote['Riccardo']).toBe(70);
    expect(quote['Federico']).toBe(30);
  });

  test('percentuale — 0% al pagatore', () => {
    const quote = calcolaQuote(100, 'Federico', 'Riccardo', 'percentuale', 0);
    expect(quote['Federico']).toBe(0);
    expect(quote['Riccardo']).toBe(100);
  });

  test('divisione sconosciuta — fallback a metà', () => {
    const quote = calcolaQuote(100, 'Riccardo', 'Federico', 'sconosciuta');
    expect(quote['Riccardo']).toBe(50);
    expect(quote['Federico']).toBe(50);
  });
});

// --- calcolaBilancio ---

describe('calcolaBilancio', () => {
  test('nessuna spesa — importo debito zero', () => {
    const bilancio = calcolaBilancio([], UTENTI);
    expect(bilancio.importoDebito).toBe(0);
  });

  test('una spesa metà — Federico deve metà a Riccardo', () => {
    const spese = [
      { importo: 100, pagatore: 'Riccardo', altroUtente: 'Federico', divisione: 'metà', percentuale: 50 }
    ];
    const bilancio = calcolaBilancio(spese, UTENTI);
    expect(bilancio.debitore).toBe('Federico');
    expect(bilancio.creditore).toBe('Riccardo');
    expect(bilancio.importoDebito).toBe(50);
  });

  test('due spese uguali da pagatori diversi — in pari', () => {
    const spese = [
      { importo: 100, pagatore: 'Riccardo', altroUtente: 'Federico', divisione: 'metà', percentuale: 50 },
      { importo: 100, pagatore: 'Federico', altroUtente: 'Riccardo', divisione: 'metà', percentuale: 50 },
    ];
    const bilancio = calcolaBilancio(spese, UTENTI);
    expect(bilancio.importoDebito).toBeCloseTo(0);
  });

  test('spesa tutto_altro — debitore è chi ha pagato', () => {
    const spese = [
      { importo: 80, pagatore: 'Riccardo', altroUtente: 'Federico', divisione: 'tutto_altro', percentuale: 100 }
    ];
    const bilancio = calcolaBilancio(spese, UTENTI);
    expect(bilancio.debitore).toBe('Federico');
    expect(bilancio.importoDebito).toBe(80);
  });

  test('compensazione incrociata — debiti si sottraggono', () => {
    const spese = [
      { importo: 100, pagatore: 'Riccardo', altroUtente: 'Federico', divisione: 'metà', percentuale: 50 },
      { importo: 40, pagatore: 'Federico', altroUtente: 'Riccardo', divisione: 'metà', percentuale: 50 },
    ];
    // Federico deve 50 a Riccardo, Riccardo deve 20 a Federico → Federico deve 30 netto
    const bilancio = calcolaBilancio(spese, UTENTI);
    expect(bilancio.debitore).toBe('Federico');
    expect(bilancio.importoDebito).toBeCloseTo(30);
  });
});

test('percentuale 0 — tutto a carico dell altro', () => {
  const spese = [
    { importo: 100, pagatore: 'Riccardo', altroUtente: 'Federico', divisione: 'percentuale', percentuale: 0 },
  ];
  expect(calcolaBilancio(spese, UTENTI)).toMatchObject({ debitore: 'Federico', importoDebito: 100 });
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
