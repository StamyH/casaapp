import { createTheme, darken, getContrastRatio, lighten } from '@mui/material/styles';

// Tutti i colori dell'app stanno qui

export const COLORI_TEMA = [
  { valore: '#5C6BC0', secondario: '#26A69A', nome: 'Indaco' },
  { valore: '#26A69A', secondario: '#42A5F5', nome: 'Verde acqua' },
  { valore: '#FF7043', secondario: '#EC407A', nome: 'Arancione' },
  { valore: '#EC407A', secondario: '#AB47BC', nome: 'Rosa' },
  { valore: '#AB47BC', secondario: '#5C6BC0', nome: 'Viola' },
  { valore: '#42A5F5', secondario: '#26A69A', nome: 'Azzurro' },
];
export const COLORE_NEUTRO = '#90A4AE';

export const COLORI_CATEGORIE = [
  '#66BB6A',
  '#FFA726',
  '#5C6BC0',
  '#78909C',
  '#EC407A',
  '#26A69A',
  '#FF7043',
  '#AB47BC',
  '#42A5F5',
];

export const COLORI_FREQUENZA = {
  giornaliera: '#FF7043',
  settimanale: '#5C6BC0',
  mensile: '#26A69A',
  specifica: '#AB47BC',
};

export const COLORI_PRIORITA = { alta: '#EF5350', media: '#FFA726', bassa: COLORE_NEUTRO };

// Lo sfondo meno favorevole su cui può finire un testo colorato
const SFONDI = { light: '#E8E8E8', dark: '#333333' };
const CONTRASTO = 4.5; // WCAG AA

// Scurisce (o schiarisce) un colore quanto basta per leggerlo
export function leggibile(colore, modalita = 'light', sfondo = SFONDI[modalita]) {
  const cambia = modalita === 'light' ? darken : lighten;
  let risultato = colore;
  for (let i = 1; getContrastRatio(risultato, sfondo) < CONTRASTO && i <= 20; i++)
    risultato = cambia(colore, i * 0.05);
  return risultato;
}

// Lo sfondo delle schede principali, con testo bianco
export const sfumatura = (primo = COLORI_TEMA[0].valore, secondo = COLORI_TEMA[0].secondario) =>
  `linear-gradient(135deg, ${leggibile(primo, 'light', '#FFFFFF')} 0%, ${leggibile(secondo, 'light', '#FFFFFF')} 100%)`;

// Le schede entrano una dopo l'altra
export const entrata = (ritardo = 0) => ({
  animation: `itemEnter var(--dur-md) var(--spring-gentle) ${ritardo}ms both`,
});

const STATI = {
  light: {
    text: { secondary: 'rgba(0, 0, 0, 0.7)' },
    error: { main: '#C62828', light: '#FDECEA', dark: '#8E1B1B' },
    success: { main: '#2E7D32', light: '#E3F3E4', dark: '#1B5E20' },
  },
  dark: {
    text: { secondary: 'rgba(255, 255, 255, 0.75)' },
    error: { main: '#EF9A9A', light: '#4A1F1F', dark: '#FFCDD2' },
    success: { main: '#81C784', light: '#1F3D21', dark: '#C8E6C9' },
  },
};

const TOCCO = { minWidth: 44, minHeight: 44 };

export const creaTema = (modalita, colore = COLORI_TEMA[0].valore) =>
  createTheme({
    palette: {
      mode: modalita,
      contrastThreshold: CONTRASTO,
      primary: { main: leggibile(colore, modalita) },
      secondary: { main: leggibile('#26A69A', modalita) },
      background: { default: modalita === 'dark' ? '#121212' : '#F5F5F5' },
      ...STATI[modalita],
    },
    typography: {
      fontFamily: '"Inter", "Roboto", sans-serif',
      h6: { fontWeight: 700 },
    },
    shape: { borderRadius: 16 },
    components: {
      // Ogni pagina ha un h1 nella barra in alto: gli altri titoli vengono dopo
      MuiTypography: {
        defaultProps: { variantMapping: { h5: 'h2', h6: 'h2', subtitle1: 'h2', subtitle2: 'h2' } },
      },
      MuiIconButton: { styleOverrides: { root: TOCCO } },
      MuiButton: { styleOverrides: { root: TOCCO } },
      MuiCheckbox: { styleOverrides: { root: TOCCO } },
      MuiToggleButton: {
        styleOverrides: { root: ({ theme }) => ({ ...TOCCO, color: theme.palette.text.secondary }) },
      },
      MuiFormControlLabel: { styleOverrides: { root: { minHeight: 44 } } },
      MuiInputBase: { styleOverrides: { root: { minHeight: 44 } } },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: { root: { display: 'block', borderRadius: 48 } }, // "block" anche quando è un link
      },
      MuiChip: {
        styleOverrides: {
          root: { '&.MuiChip-clickable, &.MuiChip-deletable': { ...TOCCO, borderRadius: 22 } },
        },
      },
    },
  });
