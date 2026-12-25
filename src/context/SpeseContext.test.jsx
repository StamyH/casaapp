import { renderHook, act } from '@testing-library/react';
import { SpeseProvider, useSpese } from './SpeseContext';

describe('SpeseContext', () => {
  afterEach(() => localStorage.clear());

  test('la prima volta non ci sono spese', () => {
    const { result } = renderHook(() => useSpese(), { wrapper: SpeseProvider });
    expect(result.current.spese).toEqual([]);
  });

  test('useSpese lancia errore fuori dal provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useSpese())).toThrow('useSpese deve essere usato dentro SpeseProvider');
    spy.mockRestore();
  });

  test('aggiungiSpesa aggiunge una spesa con id', () => {
    const { result } = renderHook(() => useSpese(), { wrapper: SpeseProvider });
    const iniziali = result.current.spese.length;

    act(() => {
      result.current.aggiungiSpesa({
        descrizione: 'Test spesa',
        importo: 50,
        categoria: 'spesa',
        pagatore: 'Anna',
        divisione: 'metà',
        percentuale: 50,
        data: '2024-01-01',
      });
    });

    expect(result.current.spese.length).toBe(iniziali + 1);
    const nuova = result.current.spese.find((s) => s.descrizione === 'Test spesa');
    expect(nuova).toBeDefined();
    expect(nuova.id).toBeDefined();
    expect(nuova.importo).toBe(50);
  });

  test('eliminaSpesa rimuove la spesa corretta', () => {
    localStorage.setItem(
      'casaapp_spese',
      JSON.stringify([
        { id: 'a', data: '2026-01-01' },
        { id: 'b', data: '2026-01-02' },
      ]),
    );
    const { result } = renderHook(() => useSpese(), { wrapper: SpeseProvider });
    const id = result.current.spese[0].id;
    const iniziali = result.current.spese.length;

    act(() => {
      result.current.eliminaSpesa(id);
    });

    expect(result.current.spese.length).toBe(iniziali - 1);
    expect(result.current.spese.find((s) => s.id === id)).toBeUndefined();
  });
});

describe('spese ricorrenti', () => {
  const affitto = {
    id: 'r1',
    descrizione: 'Affitto',
    importo: 800,
    categoria: 'affitto',
    pagatore: 'Anna',
    ricorrente: true,
    data: '2026-10-31',
  };
  const apri = () => {
    localStorage.setItem('casaapp_spese', JSON.stringify([affitto]));
    localStorage.setItem('casaapp_ultima_espansione_ricorrenti', '2026-10');
    return renderHook(() => useSpese(), { wrapper: SpeseProvider }).result;
  };

  beforeEach(() => vi.useFakeTimers().setSystemTime(new Date(2026, 10, 3)));
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('si creano all’avvio e quando l’app torna in primo piano', () => {
    const result = apri();
    expect(result.current.spese.map((s) => s.data)).toEqual(['2026-10-31', '2026-11-30']);

    vi.setSystemTime(new Date(2026, 11, 1));
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.spese.map((s) => s.data)).toEqual(['2026-10-31', '2026-11-30', '2026-12-31']);
  });

  test('cambiare la data dimentica il giorno originale', () => {
    const result = apri();
    const { id } = result.current.spese[1];
    act(() => result.current.modificaSpesa(id, { importo: 850, data: '2026-11-30' }));
    expect(result.current.spese[1].giornoRicorrenza).toBe(31);
    act(() => result.current.modificaSpesa(id, { data: '2026-11-15' }));
    expect(result.current.spese[1].giornoRicorrenza).toBeUndefined();
  });
});

test('cambiare nome o categoria aggiorna solo le spese giuste', () => {
  const base = { importo: 1, data: '2026-12-01', categoria: 'spesa', altroUtente: 'Bruno' };
  localStorage.setItem(
    'casaapp_spese',
    JSON.stringify([
      { ...base, id: 1, pagatore: 'Anna', partecipanti: ['Anna', 'Bruno'] },
      { ...base, id: 2, pagatore: 'Bruno', altroUtente: 'Anna', categoria: 'altro' },
    ]),
  );
  const { result } = renderHook(() => useSpese(), { wrapper: SpeseProvider });
  act(() => result.current.aggiornaRiferimentiUtente('Anna', 'Annalisa'));
  act(() => result.current.riassegnaCategoria('spesa', 'casa'));
  expect(result.current.spese).toMatchObject([
    { pagatore: 'Annalisa', altroUtente: 'Bruno', partecipanti: ['Annalisa', 'Bruno'], categoria: 'casa' },
    { pagatore: 'Bruno', altroUtente: 'Annalisa', categoria: 'altro' },
  ]);
  localStorage.clear();
});
