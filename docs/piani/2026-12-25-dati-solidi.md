# Fase 3 — Dati solidi

_Data: 25/12/2026 · Parte del [percorso](2026-12-25-percorso.md). La sincronizzazione non si tocca._

**Obiettivo:** spese e attività collegate alle persone con un codice e non con il nome, importi in
centesimi, spunte salvate con la data. I dati esistenti si convertono da soli.

## Formato 2

| Prima | Adesso |
| --- | --- |
| `pagatore`, `altroUtente`, `partecipanti` (nomi) | `pagatoreId`, `partecipantiId` (chi paga compreso) |
| `importo` in euro | `centesimi`, numero intero |
| `assegnato` (nome o `entrambi`) | `assegnatoId`, `null` = tutti |
| `completato` nell'attività, azzerato ogni giorno | si ricava dallo storico, che ha la data |
| persona eliminata = tolta dall'elenco | resta con `eliminato: true`, così lo storico ha un nome |

`casaapp_versione` vale `2`. Le chiavi restano le stesse.

## Regole

- La conversione parte prima dell'app, una volta sola. I dati di prima restano in `casaapp_copia_v1`.
- Se una scrittura fallisce tornano i dati di prima.
- Il bilancio dopo la conversione è lo stesso di prima, al centesimo.
- I backup della fase 1 si importano e si convertono.
- Chi compare nelle spese ma non tra le persone diventa una persona eliminata. Se non c'era nessuna
  persona (app ferma da prima del 18/05/2026) diventano persone normali.
- Ricreare una persona eliminata con lo stesso nome la riporta con il suo storico.

## Passi

- [x] **1.** `conversione.ts`, con confronto tra bilancio vecchio e nuovo su dati casuali.
- [x] **2.** Logica, dati condivisi (context) e backup in formato 2.
- [x] **3.** Pagine e componenti. Le quote di una spesa a tre si vedono tutte.
- [x] **4.** Prova nel browser: dati della versione pubblicata → aggiornamento → stessi totali.
