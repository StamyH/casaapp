import { act, renderHook } from '@testing-library/react';
import { useFilters } from './useFilters';
import { useLocalStorage } from './useLocalStorage';

test('i filtri valgono solo dopo Applica, e Azzera li toglie', () => {
  const { result } = renderHook(() => useFilters({ chi: '' }, (f) => (f.chi ? 1 : 0)));
  act(() => result.current.aggiornaStagedFiltro('chi', 'Anna'));
  expect(result.current).toMatchObject({ filtriModificati: true, filtriAttiviCount: 0 });
  act(() => result.current.applicaFiltri());
  expect(result.current).toMatchObject({ filtriModificati: false, filtriAttiviCount: 1 });
  act(() => result.current.azzeraFiltri());
  expect(result.current).toMatchObject({ filtriAttivi: { chi: '' }, filtriAttiviCount: 0 });
});

test('un valore salvato e illeggibile non blocca l’app', () => {
  localStorage.setItem('prova', '{rotto');
  const { result } = renderHook(() => useLocalStorage('prova', () => []));
  expect(result.current[0]).toEqual([]);
});
