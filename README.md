# 🏠 CasaApp

**CasaApp** è una Progressive Web App (PWA) pensata per la gestione condivisa di una casa: tiene traccia delle spese comuni, organizza le attività domestiche e mostra statistiche aggregate per tutti i coinquilini.

🔗 **Live demo:** https://StamyH.github.io/casaapp

---

## Indice

- [Funzionalità](#funzionalità)
- [Stack tecnologico](#stack-tecnologico)
- [Installazione e avvio](#installazione-e-avvio)
- [Script disponibili](#script-disponibili)
- [Deploy](#deploy)
- [Struttura del progetto](#struttura-del-progetto)
- [Documentazione dettagliata](#documentazione-dettagliata)

---

## Funzionalità

### 💸 Gestione Spese
- Registrazione spese con importo, categoria, pagatore e modalità di divisione
- Divisione equa, tutto a sé, tutto all'altro, o percentuale custom
- Spese ricorrenti con generazione automatica mensile
- Foto dello scontrino, solo sul telefono e senza il luogo dello scatto
- CSV: esportazione e importazione, anche da un estratto conto
- Filtro per categoria, ricerca testuale e ordinamento

### 📊 Bilancio
- Calcolo automatico dei debiti con algoritmo greedy multi-utente
- Saldo debito con un click (registra una transazione di pareggio)
- Filtro bilancio per categoria
- Storico saldi con date

### ✅ Attività domestiche
- Lista della spesa, dalla Home
- Task con frequenza giornaliera, settimanale, mensile o data specifica
- Reset automatico alla scadenza (giornaliero/settimanale/mensile)
- Storico completamenti per utente
- Assegnazione a una persona, a tutti o a turno

### 📅 Calendario
- Griglia mensile navigabile
- Dot colorati per utente sui giorni con attività
- Checkbox inline per completare task dal calendario

### 📈 Statistiche
- Spese per categoria, con budget mensile
- Andamento mensile con chip trend (+/- vs mese precedente)
- Completamenti attività per utente
- Grafico andamento ultimi 6 mesi

### ⚙️ Impostazioni
- Profilo utente con avatar colorato
- Tema per utente (colore primario, colore avatar, modalità chiara/scura/auto)
- Categorie spese personalizzabili con icona emoji
- Gestione utenti e nome della casa
- Backup su file, foto comprese, e ripristino

---

## Stack tecnologico

| Layer | Tecnologia |
|---|---|
| Framework | React 19, Vite; TypeScript per la logica |
| UI | Material UI (MUI) v9 + Emotion |
| Routing | React Router v7 |
| State | React Context API + `useLocalStorage` hook |
| Persistenza | `localStorage`; IndexedDB per le foto (offline-first) |
| Testing | Vitest, React Testing Library, Playwright, axe |
| CI/CD | GitHub Actions |
| Hosting | GitHub Pages |
| Font | Inter / Roboto |

---

## Installazione e avvio

### Prerequisiti
- Node.js 24
- npm 11

### Setup

```bash
# Clona il repository
git clone https://github.com/StamyH/casaapp.git
cd casaapp

# Installa le dipendenze
npm install

# Avvia in modalità sviluppo
npm start
```

L'indirizzo compare nel terminale.

---

## Script disponibili

| Comando | Descrizione |
|---|---|
| `npm start` | Avvia il server di sviluppo con hot-reload |
| `npm test` | Esegue i test della logica e dei componenti |
| `npm run test:coverage` | Come sopra, con la copertura |
| `npm run lint` | Controlla formattazione e codice |
| `npm run format` | Formatta i file |
| `npm run check` | Controlla i tipi |
| `npm run build` | Crea la build di produzione ottimizzata in `./build` |
| `npm run test:e2e` | Compila l'app e la prova nel browser |

---

## Deploy

Il deploy su **GitHub Pages** è completamente automatizzato tramite GitHub Actions.

**Flusso automatico:**
1. Ogni `push` sul branch `main` avvia la pipeline CI/CD
2. Il workflow installa le dipendenze, esegue i test e lancia la build
3. Se tutto passa, pubblica la cartella `./build` su GitHub Pages

La homepage dell'app è configurata nel `package.json`:
```json
"homepage": "https://StamyH.github.io/casaapp"
```

---

## Struttura del progetto

```
src/
├── App.jsx         rotte, tema, avviso di aggiornamento
├── tema.js         tutti i colori e il tema
├── tipi.ts         formato dei dati
├── pages/          una pagina per rotta
├── components/     componenti condivisi
├── context/        stato: persone, spese, attività, impostazioni, avvisi
├── hooks/          useLocalStorage, useModulo, useFiltri, useCategorie, useFoto
├── utils/          logica: bilancio, ricorrenti, conversione, backup, CSV, foto
└── services/       sincronizzazione, non ancora attiva
tests/              prove nel browser
docs/               documentazione e piani
```

---

## Documentazione dettagliata

| File | Contenuto |
|---|---|
| [docs/ARCHITETTURA.md](docs/ARCHITETTURA.md) | Architettura tecnica, data flow, schema localStorage |
| [docs/COMPONENTI.md](docs/COMPONENTI.md) | Tutti i componenti, pagine, hook e context |
| [docs/REQUISITI.md](docs/REQUISITI.md) | Requisiti funzionali e stato di implementazione |
| [docs/GUIDA_SVILUPPO.md](docs/GUIDA_SVILUPPO.md) | Setup sviluppo, test, convenzioni di codice |
