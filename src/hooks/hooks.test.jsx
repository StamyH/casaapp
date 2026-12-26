import React from 'react';
import { ImpostazioniProvider } from '../context/ImpostazioniContext';
import { SpeseProvider, useSpese } from '../context/SpeseContext';
import { useCategorie } from './useCategorie';
import { useModulo } from './useModulo';
import { act, renderHook } from '@testing-library/react';
import { useFiltri } from './useFiltri';
import { useLocalStorage } from './useLocalStorage';

test('i filtri valgono solo dopo Applica, e Azzera li toglie', () => {
  const { result } = renderHook(() => useFiltri({ chi: '' }));
  act(() => result.current.campo('chi').onScegli('Anna'));
  expect(result.current).toMatchObject({ modificati: true, quanti: 0 });
  act(() => result.current.applica());
  expect(result.current).toMatchObject({ modificati: false, quanti: 1 });
  act(() => result.current.azzera());
  expect(result.current).toMatchObject({ attivi: { chi: '' }, quanti: 0 });
});

test('un valore salvato e illeggibile non blocca l’app', () => {
  localStorage.setItem('prova', '{rotto');
  const { result } = renderHook(() => useLocalStorage('prova', () => []));
  expect(result.current[0]).toEqual([]);
});

test('un modulo mostra gli errori, li toglie quando si scrive e riparte vuoto', () => {
  const { result, rerender } = renderHook(({ aperto }) => useModulo(() => ({ nome: '', età: 3 }), aperto), {
    initialProps: { aperto: true },
  });
  act(() => expect(result.current.valido({ nome: 'Manca il nome', età: false })).toBe(false));
  expect(result.current.testo('nome')).toMatchObject({ error: true, helperText: 'Manca il nome' });
  expect(result.current.modificato).toBe(false);

  act(() => result.current.scelta('età').onScegli(4));
  expect(result.current.testo('nome').error).toBe(true);
  act(() => result.current.testo('nome').onChange({ target: { value: 'Anna' } }));
  expect(result.current).toMatchObject({ form: { nome: 'Anna', età: 4 }, modificato: true });
  expect(result.current.testo('nome').error).toBe(false);

  rerender({ aperto: false });
  rerender({ aperto: true });
  expect(result.current).toMatchObject({ form: { nome: '', età: 3 }, modificato: false });
});

test('le categorie: niente doppioni, budget in centesimi, spese spostate', () => {
  localStorage.setItem(
    'casaapp_spese',
    JSON.stringify([{ id: 's', categoria: 'bolletta', data: '2026-01-01', partecipantiId: [] }]),
  );
  const wrapper = ({ children }) => (
    <SpeseProvider>
      <ImpostazioniProvider>{children}</ImpostazioniProvider>
    </SpeseProvider>
  );
  const { result } = renderHook(() => ({ ...useCategorie(), ...useSpese() }), { wrapper });
  act(() => expect(result.current.aggiungi('spesa', '')).toBe(false));
  act(() => expect(result.current.aggiungi('palestra', '')).toBe(true));
  expect(result.current.etichetta('palestra')).toBe('📦 Palestra');
  act(() => result.current.cambiaBudget('palestra', '12.5'));
  expect(result.current.categorie.at(-1).budget).toBe(1250);
  act(() => result.current.cambiaBudget('palestra', ''));
  expect(result.current.categorie.at(-1).budget).toBeUndefined();
  act(() => result.current.elimina('bolletta', 'palestra'));
  expect(result.current.spese[0].categoria).toBe('palestra');
  expect(result.current.opzioni.map((o) => o.value)).not.toContain('bolletta');
});
