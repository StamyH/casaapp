# Fase 1 — Correzione dei bug

> **Per chi esegue:** usare superpowers:executing-plans (o subagent-driven-development), un task
> alla volta. I passi usano `- [x]`.

**Obiettivo:** backup, bilancio, ricorrenze, indirizzi e offline funzionano, e un test lo dimostra.

**Architettura:** la logica esce dalle pagine e va in funzioni pure in `src/utils`, provate con Jest.
Router, offline e pagine si provano con Playwright sulla build: Jest di CRA non riesce a caricare
`react-router-dom` 7. Il formato dei dati salvati non cambia, salvo un campo facoltativo.

**Strumenti:** React 19, MUI 9, CRA 5 (Jest 27), Workbox 6.6, `@playwright/test`.

**Documento di riferimento:** [percorso](2026-12-25-percorso.md)

## Vincoli generali

- Node 24 con npm 11: con npm 10 `npm ci` fallisce sul lockfile attuale.
- I dati già presenti sui telefoni si devono aprire senza perdite.
- Codice corto, nomi in italiano come nel resto del progetto, commenti solo dove servono.
- Per ogni task: test che fallisce → correzione → tutti i test verdi → voce nel `CHANGELOG.md` →
  commit `fix: …` in italiano.
- Comandi: `npm test -- --watchAll=false` e, dal task 2, `npm run test:e2e`.
- Mai `x || predefinito` sui numeri: 0 è un valore valido, si usa `??`.

## Punti da tenere d'occhio

1. **Backup rovinato o di un'altra app** — rifiutato per intero, i dati attuali restano (task 1).
2. **Prima apertura senza rete dopo una sola visita** — l'app si apre (task 2).
3. **Affitto del 31** — a febbraio cade il 28, a marzo torna il 31 (task 4).
4. **Attività mensile del 31** — nei mesi corti cade l'ultimo giorno (task 6).
5. **Emoji composte** (👨‍👩‍👧 vale 8 caratteri) — non vengono tagliate quando i limiti tornano attivi (task 7).

---

### Task 1: Backup

**File:** creare `src/utils/backup.js`, `src/utils/backup.test.js`, `CHANGELOG.md` (formato di
Pixels); modificare `src/pages/Impostazioni.jsx`.

**Causa:** tre chiavi sono testo semplice e non JSON: `casaapp_utente`, `casaapp_ultimo_reset`,
`casaapp_ultima_espansione_ricorrenti`. `JSON.parse` si ferma e non si scarica niente.

**Produce:**

- `creaBackup(): { versione: 1, esportato: string, dati: object }`
- `leggiBackup(testo: string): backup` — lancia `Error('File non valido o corrotto.')`
- `ripristinaBackup(backup): void`

- [x] **Test:**
  - `creaBackup` con `casaapp_utente = 'u_a'` e `casaapp_ultimo_reset = '2026-12-25'` non lancia errori;
  - andata e ritorno: crea → svuota `localStorage` → leggi e ripristina → ogni chiave è identica
    all'originale, testo semplice compreso;
  - `leggiBackup` rifiuta: testo non JSON; `{}`; `versione: 2`; `casaapp_spese` che non è un elenco;
    una spesa con importo non numerico o `data` non `AAAA-MM-GG`; un utente senza `id` o `nome`;
  - se una scrittura fallisce a metà (`setItem` che lancia), tornano i valori di prima.
- [x] **Correzione:** le tre funzioni; la pagina le usa e mostra il messaggio di errore.
- [x] **Verifica e commit:** `fix: backup esportabile e ripristinabile`

### Task 2: Indirizzi e offline

**File:** modificare `src/App.jsx`, `src/service-worker.js`, `package.json`, `.github/workflows/ci.yml`
e `deploy.yml`, `.gitignore`; creare `playwright.config.js`, `tests/server.mjs`,
`tests/installazione.spec.js`.

**Causa:** senza `basename` l'app esce da `/casaapp/`, quindi ricaricare dà 404. Il service worker
non conserva `index.html` all'installazione e scarta la copia dopo 24 ore.

**Produce:** `npm run test:e2e` (build + `tests/server.mjs` sulla porta 4801 + Playwright Chromium,
390×844, `Europe/Rome`). Il server imita GitHub Pages: 404 fuori da `/casaapp/`, `404.html` per i file
mancanti. Con `/casaapp/` risponde `index.html`.

- [x] **Test:**
  - si apre `/casaapp/` → l'indirizzo resta sotto `/casaapp/`, e ricaricare mostra ancora l'app;
  - si apre `/casaapp/spese` → si vede la pagina Spese;
  - **una sola** visita, service worker pronto, rete spenta → `/casaapp/` e `/casaapp/spese` si aprono;
  - lo stesso con orologio del browser avanti di 3 giorni.
- [x] **Correzione:**
  - `<BrowserRouter basename={process.env.PUBLIC_URL}>`;
  - service worker: prima la rotta di navigazione, `NetworkOnly` con `networkTimeoutSeconds: 3` e
    `handlerDidError` che risponde `matchPrecache(process.env.PUBLIC_URL + '/index.html')`; poi
    `precacheAndRoute(self.__WB_MANIFEST)` con `index.html` compreso; in `activate` si cancella la
    vecchia cache `html-cache`.
- [x] **Pipeline:** `test:e2e` in entrambi i workflow, prima della pubblicazione.
- [x] **Verifica e commit:** `fix: indirizzi sotto /casaapp e apertura senza rete`

### Task 3: Bilancio

**File:** `src/utils/helpers.js` e test, `src/pages/Home.jsx`, `src/pages/Statistiche.jsx`,
`src/components/Spese/Bilancio.jsx`, `tests/spese.spec.js`.

**Produce:** `isSaldo(spesa): boolean` in `helpers.js`, usata ovunque si controlli `'saldo'`.

- [x] **Test:**
  - spesa di 100 divisa con percentuale 0 → l'altro deve 100;
  - e2e: spesa di 100 a metà del mese scorso, saldo di 50 in questo mese → Home dice "Siete in pari!" e
    "Speso questo mese" è 0 €;
  - con `TZ=Europe/Rome`, `calcolaAttesi` di un'attività giornaliera per marzo 2026 → 31 (oggi 30, per
    l'ora legale).
- [x] **Correzione:**
  - `percentuale ?? 50` in `helpers.js` e `Statistiche.jsx`;
  - Home: il bilancio usa **tutte** le spese e il titolo diventa "📊 Bilancio"; totale e numero di spese
    del mese escludono i saldi;
  - Statistiche: il bilancio del mese esclude i saldi (dice chi deve cosa per le spese di quel mese);
  - `calcolaAttesi` si sposta in `helpers.js`; per le giornaliere conta con `getDate()`.
- [x] **Verifica e commit:** `fix: bilancio in Home, saldi e percentuale zero`

### Task 4: Spese ricorrenti

**File:** creare `src/utils/ricorrenti.js` e test; modificare `src/context/SpeseContext.jsx`.

**Produce:** `ricorrentiMancanti(spese, ultimoMese: 'AAAA-MM' | null, meseCorrente: 'AAAA-MM'): spesa[]`.
Parte dal mese dopo `ultimoMese` (se `null`, solo il mese corrente) e per ogni mese copia le ricorrenti
del mese precedente, comprese quelle appena create.

- [x] **Test:**
  - ricorrente del 20/09, `ultimoMese` 2026-09, corrente 2026-12 → 20/10, 20/11, 20/12;
  - 31/01 → 28/02 → 31/03 (la copia porta il campo facoltativo `giornoRicorrenza: 31`);
  - novembre → gennaio attraversa l'anno;
  - copia già presente (stessa descrizione, categoria e pagatore) → nessun doppione;
  - copia del mese precedente eliminata → la serie si ferma, come oggi;
  - `modificaSpesa` con una data diversa toglie `giornoRicorrenza`.
- [x] **Correzione:** il context usa la funzione all'avvio e al ritorno in primo piano
      (`visibilitychange`), come fa già `AttivitaContext`.
- [x] **Verifica e commit:** `fix: spese ricorrenti recuperate dopo mesi di assenza`

### Task 5: Persone e primo avvio

**File:** `src/context/AppContext.jsx`, `SpeseContext.jsx`, `AttivitaContext.jsx` e test;
`src/utils/helpers.js`; `src/pages/ImpostazioniUtenti.jsx`, `ImpostazioniProfilo.jsx`, `Benvenuto.jsx`;
`src/components/ImpostazioniDrawer.jsx`; `src/utils/testUtils.js`; `tests/persone.spec.js`.

**Causa:** eliminare una persona toglie il suo debito dal calcolo. Dal Profilo e dal menu laterale si
può prendere il nome di un altro: il rifiuto viene ignorato e **le spese dei due si fondono**.

**Produce:** `haContiAperti(spese, utenti, nome): boolean` in `helpers.js` (saldo netto ≥ 0,01 €).

- [x] **Test:**
  - `haContiAperti`: vero con un debito, falso dopo il saldo;
  - e2e: eliminare chi ha un debito è impedito, con "Prima salda i conti con questa persona.";
  - e2e: da Profilo, menu laterale e Benvenuto un nome già usato mostra "Esiste già un utente con questo
    nome" e le spese non cambiano;
  - primo avvio: nessuna persona, spesa o attività; si crea la prima persona e si entra;
  - dati già salvati → restano tutti.
- [x] **Correzione:** controllo del risultato di `aggiungiUtente` e `modificaUtente` nei tre punti;
      via i dati d'esempio, i nomi propri e la vecchia migrazione. Nei test si usano Anna e Bruno.
- [x] **Verifica e commit:** `fix: nomi doppi, eliminazione con debiti e primo avvio pulito`

### Task 6: Attività nel calendario

**File:** `src/utils/helpers.js` e test, `src/context/AttivitaContext.jsx`, `src/pages/Calendario.jsx`,
`src/pages/Home.jsx`, `src/components/Attivita/RiepilogoAttivita.jsx`, `tests/calendario.spec.js`.

Il formato dei dati cambia solo nella fase 3: qui lo stato dei giorni passati si ricava dallo storico.

**Produce** in `helpers.js`:

- `cadeIl(task, data: 'AAAA-MM-GG'): boolean` — unica regola usata da calendario, Home e riepilogo;
- `periodo(frequenza, data): string` — il giorno; il lunedì della settimana; `AAAA-MM`; `'unica'`;
- `completataIl(task, storico, data, oggi): boolean` — nel periodo di oggi vale `task.completato`,
  altrimenti cerca nello storico lo stesso `taskId` nello stesso periodo.

- [x] **Test:**
  - giornaliera completata il 25: il 25 è fatta, il 24 e il 26 no;
  - settimanale del lunedì completata di mercoledì: quel lunedì è fatta, il successivo no;
  - mensile del 31: cade il 30/11 e il 28/02;
  - attività con `dataFine` passata: non compare in Home;
  - e2e: selezionando domani la casella di una giornaliera è disattivata; oggi si può spuntare.
- [x] **Correzione:** in Calendario la casella è attiva solo se il periodo del giorno contiene oggi, o
      se l'attività è a data specifica.
- [x] **Verifica e commit:** `fix: spunte del calendario legate al giorno`

### Task 7: Pannelli e campi

**File:** `AggiuntaSpesa.jsx`, `AggiuntaTask.jsx`, `ImpostazioniDrawer.jsx`, `Spese.jsx`,
`ImpostazioniCategorie.jsx`, `ImpostazioniProfilo.jsx` e i test dei primi due.

**Causa:** MUI 9 ha tolto le vecchie proprietà: angoli, altezza massima e limiti non arrivano al browser.

- [x] **Test:** la descrizione della spesa ha `maxlength="100"`, l'importo `min="0.01"`, il titolo
      dell'attività `maxlength="80"`; e2e: il pannello ha angoli da 24 px e lascia vedere la pagina sopra.
- [x] **Correzione:** `PaperProps` → `slotProps.paper`, `inputProps` → `slotProps.htmlInput`,
      `InputProps` → `slotProps.input`, `InputLabelProps` → `slotProps.inputLabel`. Il limite delle
      emoji passa da 4 a 16.
- [x] **Verifica:** `grep -rnE "PaperProps|InputLabelProps|[iI]nputProps=" src` non trova niente e i test
      non mostrano più "React does not recognize". Commit: `fix: stili e limiti ignorati da MUI 9`

### Task 8: Via la sincronizzazione finta — non eseguito

_Per scelta (25/12/2026) la sincronizzazione non si tocca per ora._

**File:** eliminare `src/services/backend/`, `src/context/BackendContext.jsx`,
`src/pages/ImpostazioniBackend.jsx`; modificare `src/App.jsx`, `src/pages/Impostazioni.jsx`,
`package.json`, `README.md`, `docs/`.

**Perché:** la pagina promette Firebase e Raspberry Pi ma spese e attività restano sul telefono, e il test
di connessione risponde sempre "riuscita". La fase 4 la rifà con login e regole di sicurezza.

- [ ] **Test e2e:** in Impostazioni non c'è "Backend & Sincronizzazione"; dopo l'avvio
      `casaapp_backend_config` (può contenere un token) non è più in `localStorage`.
- [ ] **Correzione:** rimozione, anche della dipendenza `firebase`; dai documenti si tolgono
      `npm run deploy` e la guida Raspberry, che non esistono.
- [ ] **Verifica e commit:** `fix: rimossa la sincronizzazione non funzionante`

---

## Chiusura

- [x] Tutti i test verdi e `npm run build` riuscita.
- [ ] Prova a mano su iPhone dopo la pubblicazione: i dati di prima ci sono, il backup si scarica, l'app
      si apre in modalità aereo.

## Differenze rispetto al piano

- Il task 8 non è stato eseguito: pagina, backend e dipendenza `firebase` sono rimasti com'erano. Il
  test di connessione può ancora rispondere "riuscita" per errore.
- MUI 9 ignorava anche le proprietà di stile scritte direttamente su `Typography` e `DialogTitle`
  (`fontWeight`, `mb`…), in tutta l'app: il task 7 le ha spostate in `sx`, tranne nella pagina della
  sincronizzazione.
- L'apertura offline "dopo tre giorni" si prova con risposte datate dal server, non con l'orologio del
  browser, che non arriva al service worker.
- Il backup accetta spese con la data vuota, perché il modulo permette di svuotarla.
- I test usano l'ora italiana (`TZ=Europe/Rome`).
- Dalla revisione finale: il backup controlla anche id, pagatore, partecipanti, date reali e frequenze;
  le Statistiche parlano di "quota" e non di debito; la schermata di errore torna a `/casaapp/`.
