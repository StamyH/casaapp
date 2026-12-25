import { getContrastRatio } from '@mui/material/styles';
import {
  COLORE_NEUTRO,
  COLORI_CATEGORIE,
  COLORI_FREQUENZA,
  COLORI_PRIORITA,
  COLORI_TEMA,
  creaTema,
  leggibile,
  sfumatura,
} from './tema';

const TUTTI = [
  ...COLORI_TEMA.map((c) => c.valore),
  ...COLORI_CATEGORIE,
  ...Object.values(COLORI_FREQUENZA),
  ...Object.values(COLORI_PRIORITA),
  COLORE_NEUTRO,
];

test.each([
  ['light', ['#FFFFFF', '#F5F5F5', '#E8E8E8']],
  ['dark', ['#121212', '#1E1E1E', '#333333']],
])('ogni colore si legge su ogni sfondo — %s', (modalita, sfondi) => {
  TUTTI.forEach((c) =>
    sfondi.forEach((s) => expect(getContrastRatio(leggibile(c, modalita), s)).toBeGreaterThanOrEqual(4.5)),
  );
});

test('un colore già leggibile non cambia', () => {
  expect(leggibile('#000000')).toBe('#000000');
});

test('il testo bianco si legge su tutte le sfumature', () => {
  COLORI_TEMA.forEach(({ valore, secondario }) => {
    const estremi = sfumatura(valore, secondario).match(/rgb\([^)]+\)|#\w{6}/g);
    expect(estremi).toHaveLength(2);
    estremi.forEach((c) => expect(getContrastRatio(c, '#FFFFFF')).toBeGreaterThanOrEqual(4.5));
  });
});

test.each(['light', 'dark'])('il testo sui pulsanti si legge — %s', (modalita) => {
  COLORI_TEMA.forEach(({ valore }) => {
    const { primary, error, success } = creaTema(modalita, valore).palette;
    [primary, error, success].forEach((c) =>
      expect(getContrastRatio(c.main, c.contrastText)).toBeGreaterThanOrEqual(4.5),
    );
  });
});
