import { andamento, meseSpostato, pagatoEQuota, perCategoria, speseDelMese, trascurate } from './statistiche';

const spesa = (centesimi, data, piu = {}) => ({
  centesimi,
  data,
  categoria: 'spesa',
  pagatoreId: 'a',
  partecipantiId: ['a', 'b'],
  divisione: 'metà',
  ...piu,
});

test('il mese si sposta anche da un anno all’altro', () => {
  expect(meseSpostato('2026-01', -1)).toBe('2025-12');
  expect(meseSpostato('2026-12', 1)).toBe('2027-01');
  expect(meseSpostato('2026-12', -24)).toBe('2024-12');
});

test('le spese del mese non contano i saldi', () => {
  const buona = spesa(100, '2026-12-01');
  const altre = [spesa(5, '2026-11-30'), spesa(7, '2026-12-02', { tipo: 'saldo' })];
  expect(speseDelMese([buona, ...altre], '2026-12')).toEqual([buona]);
});

test('le categorie vanno dalla più costosa', () => {
  const spese = [spesa(100, ''), spesa(300, '', { categoria: 'casa' }), spesa(50, '')];
  expect(perCategoria(spese)).toEqual([
    ['casa', 300],
    ['spesa', 150],
  ]);
});

test('quanto ha pagato e qual è la sua parte', () => {
  const spese = [spesa(100, ''), spesa(60, '', { pagatoreId: 'b', partecipantiId: ['b'] })];
  expect(pagatoEQuota(spese, 'a')).toEqual({ pagato: 100, quota: 50 });
  expect(pagatoEQuota(spese, 'b')).toEqual({ pagato: 60, quota: 110 });
});

test('le attività trascurate partono dalla meno fatta, senza quelle non previste', () => {
  const attivita = [
    { id: 'm', titolo: 'Vetri', frequenza: 'mensile', giornoMese: 1 },
    { id: 'g', titolo: 'Piatti', frequenza: 'giornaliera' },
    { id: 's', titolo: 'Altro mese', frequenza: 'specifica', dataSpecifica: '2026-10-01' },
  ];
  const storico = [
    { taskId: 'm', data: '2026-12-01' },
    { taskId: 'g', data: '2026-12-02' },
    { taskId: 'g', data: '2026-11-02' },
  ];
  const trovate = trascurate(attivita, storico, '2026-12', '2026-12-10');
  expect(trovate.map((t) => [t.task.id, t.effettivi, t.attesi, t.tasso])).toEqual([
    ['g', 1, 10, 10],
    ['m', 1, 1, 100],
  ]);
});

test('l’andamento è di sei mesi e finisce con quello scelto', () => {
  const mesi = andamento([spesa(100, '2026-12-01')], [{ data: '2026-11-02' }], '2026-12');
  expect(mesi.map((m) => m.mese)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
  expect(mesi.slice(4)).toEqual([
    { mese: '2026-11', fatte: 1, centesimi: 0 },
    { mese: '2026-12', fatte: 0, centesimi: 100 },
  ]);
});
