import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { AppProvider } from './AppContext';
import { AttivitaProvider, useAttivita } from './AttivitaContext';

const wrapper = ({ children }) => (
  <AppProvider>
    <AttivitaProvider>{children}</AttivitaProvider>
  </AppProvider>
);

describe('AttivitaContext', () => {
  const ATTIVITA = ['a', 'b'].map((id) => ({
    id,
    titolo: id,
    frequenza: 'giornaliera',
    assegnatoId: 'u_a',
  }));
  beforeEach(() => {
    localStorage.setItem('casaapp_versione', '2');
    localStorage.setItem('casaapp_attivita', JSON.stringify(ATTIVITA));
  });
  afterEach(() => localStorage.clear());

  test('la prima volta non ci sono attività', () => {
    localStorage.clear();
    const { result } = renderHook(() => useAttivita(), { wrapper });
    expect(result.current.attivita).toEqual([]);
  });

  test('useAttivita lancia errore fuori dal provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useAttivita())).toThrow(
      'useAttivita deve essere usato dentro AttivitaProvider',
    );
    spy.mockRestore();
  });

  test('aggiungiAttivita aggiunge con completato false e id', () => {
    const { result } = renderHook(() => useAttivita(), { wrapper });
    const iniziali = result.current.attivita.length;

    act(() => {
      result.current.aggiungiAttivita({
        titolo: 'Test task',
        frequenza: 'giornaliera',
        giornoSettimana: null,
        giornoMese: null,
        dataSpecifica: null,
        assegnatoId: 'u_a',
      });
    });

    expect(result.current.attivita.length).toBe(iniziali + 1);
    const nuova = result.current.attivita.find((a) => a.titolo === 'Test task');
    expect(nuova.completato).toBe(false);
    expect(nuova.id).toBeDefined();
  });

  test('toggleAttivita inverte il completato', () => {
    const { result } = renderHook(() => useAttivita(), { wrapper });
    const id = result.current.attivita[0].id;
    const iniziale = result.current.attivita[0].completato;

    act(() => {
      result.current.toggleAttivita(id);
    });

    expect(result.current.attivita.find((a) => a.id === id).completato).toBe(!iniziale);
  });

  test('toggleAttivita due volte ripristina il valore originale', () => {
    const { result } = renderHook(() => useAttivita(), { wrapper });
    const id = result.current.attivita[0].id;
    const iniziale = result.current.attivita[0].completato;

    act(() => {
      result.current.toggleAttivita(id);
    });
    act(() => {
      result.current.toggleAttivita(id);
    });

    expect(result.current.attivita.find((a) => a.id === id).completato).toBe(iniziale);
  });

  test('eliminaAttivita rimuove l attività corretta', () => {
    const { result } = renderHook(() => useAttivita(), { wrapper });
    const id = result.current.attivita[0].id;
    const iniziali = result.current.attivita.length;

    act(() => {
      result.current.eliminaAttivita(id);
    });

    expect(result.current.attivita.length).toBe(iniziali - 1);
    expect(result.current.attivita.find((a) => a.id === id)).toBeUndefined();
  });

  test('la spunta scade da sola quando finisce il suo periodo', () => {
    vi.useFakeTimers().setSystemTime(new Date('2026-12-31T22:00:00'));
    const frequenze = ['giornaliera', 'settimanale', 'mensile', 'specifica'];
    localStorage.setItem(
      'casaapp_attivita',
      JSON.stringify(frequenze.map((f) => ({ id: f, titolo: f, frequenza: f, assegnatoId: null }))),
    );
    const { result } = renderHook(() => useAttivita(), { wrapper });
    const fatte = () => result.current.attivita.filter((a) => a.completato).map((a) => a.id);
    frequenze.forEach((f) => act(() => result.current.toggleAttivita(f, 'u_a')));
    expect(fatte()).toEqual(frequenze);

    const passaA = (ora) =>
      act(() => {
        vi.setSystemTime(new Date(ora));
        document.dispatchEvent(new Event('visibilitychange'));
      });
    passaA('2027-01-01T08:00:00');
    expect(fatte()).toEqual(['settimanale', 'specifica']);
    passaA('2027-01-04T08:00:00');
    expect(fatte()).toEqual(['specifica']);
    vi.useRealTimers();
  });

  test('chi spunta resta nello storico, e lo stato non si salva due volte', () => {
    const { result } = renderHook(() => useAttivita(), { wrapper });
    act(() => result.current.toggleAttivita('a', 'u_b'));
    act(() => result.current.modificaAttivita('b', { titolo: 'Vetri' }));
    expect(result.current.attivita[0]).toMatchObject({ completato: true, completatoDaId: 'u_b' });
    expect(result.current.attivita[1].titolo).toBe('Vetri');
    expect(JSON.parse(localStorage.getItem('casaapp_attivita'))[0]).not.toHaveProperty('completato');
    act(() => result.current.eliminaAttivita('a'));
    expect(result.current.attivita.map((a) => a.id)).toEqual(['b']);
  });
});
