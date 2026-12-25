import { renderHook, act } from '@testing-library/react';
import { AttivitaProvider, useAttivita } from './AttivitaContext';

describe('AttivitaContext', () => {
  const ATTIVITA = ['a', 'b'].map(id => ({ id, titolo: id, frequenza: 'giornaliera', assegnato: 'Anna', completato: false }));
  beforeEach(() => localStorage.setItem('casaapp_attivita', JSON.stringify(ATTIVITA)));
  afterEach(() => localStorage.clear());

  test('la prima volta non ci sono attività', () => {
    localStorage.clear();
    const { result } = renderHook(() => useAttivita(), { wrapper: AttivitaProvider });
    expect(result.current.attivita).toEqual([]);
  });

  test('useAttivita lancia errore fuori dal provider', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useAttivita())).toThrow('useAttivita deve essere usato dentro AttivitaProvider');
    spy.mockRestore();
  });

  test('aggiungiAttivita aggiunge con completato false e id', () => {
    const { result } = renderHook(() => useAttivita(), { wrapper: AttivitaProvider });
    const iniziali = result.current.attivita.length;

    act(() => {
      result.current.aggiungiAttivita({
        titolo: 'Test task',
        frequenza: 'giornaliera',
        giornoSettimana: null,
        giornoMese: null,
        dataSpecifica: null,
        assegnato: 'Anna',
      });
    });

    expect(result.current.attivita.length).toBe(iniziali + 1);
    const nuova = result.current.attivita.find(a => a.titolo === 'Test task');
    expect(nuova.completato).toBe(false);
    expect(nuova.id).toBeDefined();
  });

  test('toggleAttivita inverte il completato', () => {
    const { result } = renderHook(() => useAttivita(), { wrapper: AttivitaProvider });
    const id = result.current.attivita[0].id;
    const iniziale = result.current.attivita[0].completato;

    act(() => { result.current.toggleAttivita(id); });

    expect(result.current.attivita.find(a => a.id === id).completato).toBe(!iniziale);
  });

  test('toggleAttivita due volte ripristina il valore originale', () => {
    const { result } = renderHook(() => useAttivita(), { wrapper: AttivitaProvider });
    const id = result.current.attivita[0].id;
    const iniziale = result.current.attivita[0].completato;

    act(() => { result.current.toggleAttivita(id); });
    act(() => { result.current.toggleAttivita(id); });

    expect(result.current.attivita.find(a => a.id === id).completato).toBe(iniziale);
  });

  test('eliminaAttivita rimuove l attività corretta', () => {
    const { result } = renderHook(() => useAttivita(), { wrapper: AttivitaProvider });
    const id = result.current.attivita[0].id;
    const iniziali = result.current.attivita.length;

    act(() => { result.current.eliminaAttivita(id); });

    expect(result.current.attivita.length).toBe(iniziali - 1);
    expect(result.current.attivita.find(a => a.id === id)).toBeUndefined();
  });

  test.each([
    ['stessa settimana', '2026-12-28', '2026-12-30', ['settimanale', 'mensile', 'specifica']],
    ['settimana e mese nuovi', '2026-12-31', '2027-01-04', ['specifica']],
    ['stessa settimana a cavallo dell anno', '2026-12-31', '2027-01-01', ['settimanale', 'specifica']],
  ])('azzera solo ciò che è scaduto — %s', (_, ultimo, oggi, restano) => {
    jest.useFakeTimers('modern').setSystemTime(new Date(`${oggi}T09:00:00`));
    localStorage.setItem('casaapp_ultimo_reset', ultimo);
    localStorage.setItem('casaapp_attivita', JSON.stringify(
      ['giornaliera', 'settimanale', 'mensile', 'specifica'].map(f => ({ id: f, titolo: f, frequenza: f, completato: true }))
    ));
    const { result } = renderHook(() => useAttivita(), { wrapper: AttivitaProvider });
    jest.useRealTimers();
    expect(result.current.attivita.filter(a => a.completato).map(a => a.id)).toEqual(restano);
  });
});
