# 🛠️ Guida allo sviluppo — CasaApp

Questa guida è rivolta agli sviluppatori che vogliono lavorare sul codice di CasaApp: setup dell'ambiente, esecuzione dei test, flusso di deploy e convenzioni di codice.

---

## Prerequisiti

| Tool | Versione minima |
|---|---|
| Node.js | 24 |
| npm | 11 |
| Git | qualsiasi versione recente |

Verifica le versioni installate:
```bash
node -v
npm -v
```

---

## Setup iniziale

```bash
# 1. Clona il repository
git clone https://github.com/StamyH/casaapp.git
cd casaapp

# 2. Installa le dipendenze
npm install

# 3. Avvia il server di sviluppo
npm start
```

L'indirizzo compare nel terminale.

---

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm start` | sviluppo, con aggiornamento immediato |
| `npm run lint` | formattazione e codice (`npm run format` per sistemare) |
| `npm run check` | tipi |
| `npm test` | logica e componenti; con `-- --watch` riparte a ogni modifica |
| `npm run test:coverage` | come sopra, con la copertura minima richiesta |
| `npm run test:e2e` | compila e prova l'app in Chrome e in WebKit, il motore di Safari |

La prima volta: `npx playwright install chromium webkit`. Solo Chrome: `npm run test:e2e -- --project Chrome`.

## Test

- `src/**/*.test.*`: accanto al file provato. `src/utils/testUtils.jsx` prepara i context.
- `tests/*.spec.js`: nel browser, su un server che imita GitHub Pages. `apri(dati, pagina)` in
  `tests/helpers.js` apre l'app con i dati indicati.
- `tests/accessibilita.spec.js`: una pagina nuova va aggiunta al suo elenco.
- Una prova fallisce anche per un errore nella console; se lo provoca apposta ha il tag `@errori`.
- `tests/sicurezza.spec.js`: nessuna richiesta verso altri siti e nessuno script estraneo.

---

## Aggiungere una nuova pagina

1. Crea il file in `src/pages/NuovaPagina.jsx`
2. Aggiungila alle route in `src/App.jsx`:
   ```jsx
   import NuovaPagina from './pages/NuovaPagina';
   // ...
   <Route path="/nuova-pagina" element={<NuovaPagina />} />
   ```
3. Se deve comparire nella bottom nav, aggiorna `src/components/Layout/BottomNav.jsx`
4. Se deve comparire nella navbar, aggiorna il mapping `path → titolo` in `src/components/Layout/Navbar.jsx`

---

## Aggiungere un nuovo context

1. Crea `src/context/NuovoContext.jsx` seguendo il pattern degli altri context:
   ```jsx
   const NuovoContext = createContext();

   export function NuovoProvider({ children }) {
     const [stato, setStato] = useLocalStorage('casaapp_nuovo', () => []);
     // ...
     return (
       <NuovoContext.Provider value={{ stato, /* funzioni */ }}>
         {children}
       </NuovoContext.Provider>
     );
   }

   export function useNuovo() {
     const ctx = useContext(NuovoContext);
     if (!ctx) throw new Error('useNuovo deve essere usato dentro NuovoProvider');
     return ctx;
   }
   ```
2. Wrappa il provider in `App.jsx` nell'ordine corretto
3. Scegli una chiave `casaapp_*` univoca per localStorage e aggiungila a `CONTROLLI[2]` in `src/utils/backup.ts`

---

## Aggiungere una categoria spesa

Le categorie di default sono definite in `ImpostazioniContext.jsx`:

```js
const IMPOSTAZIONI_INIZIALI = {
  categorie: [
    { nome: 'spesa', icona: '🛒' },
    { nome: 'bolletta', icona: '⚡' },
    { nome: 'affitto', icona: '🏠' },
    { nome: 'altro', icona: '📦' },
  ],
};
```

Le categorie personalizzate si aggiungono dall'interfaccia (Impostazioni → Categorie).

---

## Aggiungere un colore

In `COLORI_TEMA`, in `src/tema.js`. Il massimo di persone è il numero di colori.

---

## Convenzioni di codice

### Naming

| Cosa | Convenzione | Esempio |
|---|---|---|
| Componenti React | PascalCase | `TaskCard.jsx` |
| Hook | camelCase con prefisso `use` | `useLocalStorage.js` |
| Context | PascalCase con suffisso `Context` | `AppContext.jsx` |
| Variabili / funzioni | camelCase | `aggiungiSpesa` |
| Costanti globali | UPPER_SNAKE_CASE | `MAX_UTENTI` |
| File CSS | camelCase o kebab-case | `animations.css` |

### Lunghezza

ESLint ferma funzioni oltre 120 righe, file oltre 250 e complessità oltre 12: si divide, non si alza il limite.
I pezzi già pronti sono in [Componenti](COMPONENTI.md).

### Stile

Si usa `sx` di MUI. Animazioni: `entrata(ritardo)` in `src/tema.js` e le variabili di
`src/styles/animations.css`.

### Date

Usa sempre:
- `oggiLocale()` per ottenere la data di oggi come stringa
- `formatoData(date)` per convertire un `Date` in stringa
- `new Date(dateStr + 'T00:00:00')` per parsare una stringa data (evita il bug UTC)

Non usare `new Date(dateStr)` o `toISOString()` per operazioni locali.

### ID

Gli id nuovi si creano con `crypto.randomUUID()`.

---

## Debug e troubleshooting

### Resettare i dati

Per resettare tutti i dati dell'app (utile durante lo sviluppo):

```js
// Nella console del browser
Object.keys(localStorage)
  .filter(k => k.startsWith('casaapp_'))
  .forEach(k => localStorage.removeItem(k));
location.reload();
```

### Ispezionare lo stato dei context

Installa [React Developer Tools](https://react.dev/learn/react-developer-tools) per Chrome/Firefox. I context appaiono nell'albero dei componenti come `AppContext.Provider`, `SpeseContext.Provider`, ecc.

### Il Service Worker in sviluppo

In modalità sviluppo (`npm start`) il Service Worker è disabilitato per default (viene registrato solo in produzione). Per testare il comportamento offline, usa la build di produzione:

```bash
npm run build
npx vite preview
```

Poi vai su DevTools → Application → Service Workers.

---

## Pubblicazione

`ci.yml`, a ogni pull request:

- `build-and-test`: vulnerabilità, `lint`, `check`, `test:coverage`, build e Lighthouse
- `dispositivi`: `test:e2e` in Chrome e WebKit

`codeql.yml` cerca errori di sicurezza nel codice. Questi controlli ripartono anche ogni lunedì.

`deploy.yml`, a ogni push su `main`, ripete `ci.yml`, pubblica su GitHub Pages e controlla che il sito risponda.

`npm install` attiva `.githooks/pre-push`, che blocca il push diretto su `main`.

---

## Cosa manca

Vedi il [percorso](piani/2026-12-25-percorso.md).
