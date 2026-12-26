# 🏗️ Architettura di CasaApp

## Panoramica

CasaApp è una Single Page Application (SPA) React che funziona interamente lato client. Non esiste un backend: i dati stanno nel browser, in `localStorage`, e le foto degli scontrini in IndexedDB. L'architettura è pensata per essere offline-first e installabile come PWA.

---

## Stack tecnologico

| Livello | Scelta | Versione |
|---|---|---|
| UI Framework | React | 19 |
| Component library | Material UI (MUI) | 9 |
| CSS-in-JS | Emotion (peer di MUI) | 11 |
| Routing | React Router DOM | 7 |
| State management | React Context API | — |
| Persistenza | `localStorage` | — |
| Test | Vitest, React Testing Library, Playwright, axe | — |
| Build tool | Vite | 8 |
| CI/CD | GitHub Actions | — |
| Hosting | GitHub Pages | — |

---

## Architettura dei componenti

```
App.jsx
└── ErrorBoundary
    └── AppProvider (context utenti)
        └── SpeseProvider (context spese)
            └── AttivitaProvider (context attività)
                └── ImpostazioniProvider (context impostazioni)
                    └── BrowserRouter
                        └── AuthGuard (theme + routing guard)
                            ├── Navbar
                            ├── Routes → [pagine]
                            └── BottomNav
```

### AuthGuard

`AuthGuard` è il componente che gestisce:

1. **Autenticazione**: reindirizza a `/benvenuto` se non c'è un utente attivo
2. **Tema MUI**: crea dinamicamente il tema con il colore dell'utente attivo e la modalità chiara/scura
3. **Service Worker**: ascolta l'evento `swUpdateAvailable` e mostra uno Snackbar con il pulsante "Aggiorna"
4. **Responsive dark mode**: rileva la preferenza di sistema con `matchMedia` e la aggiorna in tempo reale

---

## Data Flow

```
localStorage
     │
     ▼
Context (AppContext / SpeseContext / AttivitaContext / ImpostazioniContext)
     │
     ▼
Pagine (Home, Spese, Attivita, ...)
     │
     ▼
Componenti (SpesaCard, TaskCard, Bilancio, ...)
```

Ogni Context:
- Inizializza lo stato leggendo da `localStorage` al mount
- Espone funzioni CRUD (aggiungi, modifica, elimina)
- Persiste automaticamente ogni modifica via `useLocalStorage`, che segue anche le altre schede aperte

---

## Schema localStorage

Tutte le chiavi usano il prefisso `casaapp_` per evitare conflitti.

| Chiave | Tipo | Descrizione |
|---|---|---|
| `casaapp_utenti` | `Utente[]` | Array di tutti gli utenti |
| `casaapp_utente` | `string` | ID dell'utente attivo (es. `"u_anna"`) |
| `casaapp_spese` | `Spesa[]` | Array di tutte le spese |
| `casaapp_attivita` | `Attivita[]` | Array di tutte le attività |
| `casaapp_storico_attivita` | `Completamento[]` | Storico completamenti attività |
| `casaapp_impostazioni` | `Impostazioni` | Nome casa, categorie, primo giorno settimana |
| `casaapp_lista` | `{id, nome, presa}[]` | Lista della spesa |
| `casaapp_versione` | `string` | Formato dei dati, ora `2` |
| `casaapp_copia_v1` | `string` | Copia dei dati prima della conversione |
| `casaapp_ultima_espansione_ricorrenti` | `string` | Mese `YYYY-MM` dell'ultima generazione ricorrenti |

---

## Struttura dei dati

I tipi sono in `src/tipi.ts`. Tre regole:

- Le persone si indicano sempre per id. Chi viene eliminato resta con `eliminato: true`, per i conti passati.
- Gli importi sono interi in centesimi.
- Un'attività non salva se è fatta: si ricava dallo storico (`completamentoDel`), come il turno (`diTurno`).

All'avvio `aggiornaDati` converte il formato 1 nel 2 (`conversione.ts`), tutto insieme o niente.

### Foto degli scontrini

`src/utils/foto.ts` le ridisegna a 1200 px, così perdono i dati nascosti come il luogo, e le salva in
IndexedDB con l'id della spesa. Quelle senza più una spesa si tolgono all'avvio successivo, per poter
annullare l'eliminazione.

### Backup

Un file JSON con i dati e le foto. `leggiBackup` controlla ogni campo prima di accettarlo e legge i formati
1 e 2. Una chiave nuova va aggiunta a `CONTROLLI[2]` in `backup.ts`, altrimenti resta fuori dal backup.

---

## Algoritmo di calcolo del bilancio

In `src/utils/helpers.ts`, `calcolaDebiti`.

**Step 1 — Calcolo saldi netti per utente:**

Per ogni spesa, si calcola la quota di ciascun partecipante tramite `calcolaQuote`. Il pagatore accumula un credito pari alla somma delle quote degli altri; gli altri accumulano un debito.

**Step 2 — Algoritmo greedy di minimizzazione transazioni:**

Con N utenti e saldi netti già calcolati:
1. Trova il creditore massimo e il debitore massimo
2. Il debitore paga il minimo tra il suo debito e il credito del creditore
3. Aggiorna i saldi e ripeti finché tutti i saldi sono a zero

Così i pagamenti sono pochi: al massimo uno in meno delle persone.

**Modalità di divisione:**

| `divisione` | Comportamento |
|---|---|
| `equa` / `metà` | Importo diviso equamente tra tutti i partecipanti |
| `tutto_mio` | Il pagatore si accolla tutto; gli altri devono 0 |
| `tutto_altro` | Gli altri si dividono l'intero importo; il pagatore deve 0 |
| `percentuale` | Il pagatore paga la sua %; il resto diviso tra gli altri |

---

## Attività fatte e turni

Una giornaliera vale per il giorno, una settimanale per la settimana, una mensile per il mese: passato il
periodo risulta di nuovo da fare, senza modificare i dati. A turno, tocca alla persona dopo l'ultima che
l'ha fatta; se nessuno la fa, il turno non passa.

Le date si leggono sempre con `T00:00:00`: senza, JavaScript le prende in UTC e può cambiare giorno.

---

## Spese ricorrenti

`src/utils/ricorrenti.ts`: all'avvio, e quando l'app torna in primo piano, crea le copie dei mesi mancanti
nello stesso giorno (o l'ultimo del mese). Eliminare l'ultima copia ferma la serie.

---

## Routing

| Path | Componente | Auth richiesta |
|---|---|---|
| `/benvenuto` | `Benvenuto` | No |
| `/` | `Home` | Sì |
| `/spese` | `Spese` | Sì |
| `/attivita` | `Attivita` | Sì |
| `/statistiche` | `Statistiche` | Sì |
| `/lista` | `Lista` | Sì |
| `/calendario` | `Calendario` | Sì |
| `/impostazioni` | `Impostazioni` | Sì |
| `/impostazioni/profilo` | `ImpostazioniProfilo` | Sì |
| `/impostazioni/tema` | `ImpostazioniTema` | Sì |
| `/impostazioni/utenti` | `ImpostazioniUtenti` | Sì |
| `/impostazioni/categorie` | `ImpostazioniCategorie` | Sì |
| `/impostazioni/casa` | `ImpostazioniCasa` | Sì |
| `*` | Redirect a `/` | — |

L'"autenticazione" è semplice: se `utenteAttivo` è `null` e il path non è `/benvenuto`, si viene reindirizzati alla schermata di selezione profilo.

---

## Tema

Tutti i colori sono in `src/tema.js`. `creaTema` fa il tema della persona attiva e `leggibile` corregge un
colore finché ha contrasto sufficiente. Ogni persona ha un colore suo: quindi al massimo 6 persone.

---

## Uso offline e aggiornamenti

`src/service-worker.js`, preparato da `vite-plugin-pwa`, tiene l'app in memoria. Quando c'è una versione
nuova compare "Aggiorna".

La build aggiunge una Content-Security-Policy (`vite.config.mjs`): si eseguono solo gli script dell'app.

---

## CI/CD

`ci.yml` e `codeql.yml` controllano ogni pull request; `deploy.yml` pubblica ciò che arriva su `main`. I passi sono in
[Guida allo sviluppo](GUIDA_SVILUPPO.md).
