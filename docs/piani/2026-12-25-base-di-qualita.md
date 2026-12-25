# Fase 2 — Base di qualità

_Data: 25/12/2026 · Parte del [percorso](2026-12-25-percorso.md). La sincronizzazione non si tocca._

**Obiettivo:** strumenti attuali e controlli automatici, senza cambiare nulla per chi usa l'app.

## Vincoli

- Il service worker resta `/casaapp/service-worker.js`: i telefoni con l'app installata devono aggiornarsi.
- La build resta in `build/` e l'app sotto `/casaapp/`.
- I dati salvati non cambiano formato (è la fase 3).
- I file della sincronizzazione restano identici.

## Passi

- [x] **1. Vite e Vitest** al posto di `react-scripts`. Prova in più: chi ha la versione vecchia riceve la nuova.
- [x] **2. ESLint e Prettier**, `.nvmrc`, comando `npm run lint`.
- [x] **3. TypeScript** per la logica (`src/utils`), comando `npm run check`, copertura ≥ 80%.
- [x] **4. Sicurezza e privacy:** politica dei contenuti (CSP), nessuna richiesta verso altri siti,
      testi con HTML mostrati come testo, `npm audit` senza vulnerabilità alte nelle librerie dell'app.
- [x] **5. Pipeline:** controlli in un solo file riusato dalla pubblicazione, Lighthouse, Dependabot, Safari simulato.

Le anteprime per ramo richiedono Firebase Hosting: slittano alla fase 4. axe entra con la fase 5.
