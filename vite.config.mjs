import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

process.env.TZ = 'Europe/Rome'; // per i test; la build non dipende dall'ora

// Solo codice nostro: niente script, immagini o invii verso altri siti. Le connessioni restano
// aperte perché la pagina della sincronizzazione si collega all'indirizzo scelto da chi la usa.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'", // gli stili di MUI
  "img-src 'self' data:",
  "connect-src 'self' https: http:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const politicaDeiContenuti = {
  name: 'politica-dei-contenuti',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
      injectTo: 'head-prepend',
    },
  ],
};

export default defineConfig({
  base: '/casaapp/',
  build: { outDir: 'build' },
  plugins: [
    react(),
    politicaDeiContenuti,
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'service-worker.js', // non cambiare: i telefoni cercano qui gli aggiornamenti
      injectRegister: false,
      manifest: false, // c'è già public/manifest.json
      injectManifest: { globPatterns: ['**/*.{js,css,html,woff2}'], globIgnores: ['404.html'] },
    }),
  ],
  test: {
    include: ['src/**/*.test.{js,jsx,ts,tsx}'],
    environment: 'jsdom',
    globals: true,
    setupFiles: 'src/setupTests.js',
    coverage: {
      include: ['src/utils/*.ts', 'src/hooks/*', 'src/context/*'],
      exclude: ['src/context/BackendContext.jsx', '**/*.test.*'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
