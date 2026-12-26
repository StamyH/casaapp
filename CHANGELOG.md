# Changelog

Tutte le modifiche importanti, con la data in cui sono state fatte.
Formato: [Keep a Changelog](https://keepachangelog.com/it-IT/1.1.0/).

## [Non pubblicato]

### Aggiunto

- 25/12 — Lista della spesa, dalla Home. Per ora è su ogni telefono: diventa condivisa con la sincronizzazione.
- 25/12 — "Annulla" dopo aver eliminato una spesa o un'attività, saldato un debito o tolto le voci prese.
- 25/12 — Attività "A turno": ogni volta che è fatta passa alla persona dopo.
- 25/12 — Budget mensile per categoria, con quanto resta nelle Statistiche.
- 25/12 — Foto dello scontrino nelle spese. Resta sul telefono, rimpicciolita e senza il luogo dello scatto;
  il backup la comprende.
- 25/12 — "Importa CSV" nelle Spese: legge anche gli estratti conto, salta i doppioni e le persone che non sono in casa, e si può annullare.
  Il CSV esportato ha anche "Diviso con" e "Percentuale".

- 26/12 — Controlli automatici: ricerca di errori di sicurezza nel codice, dipendenze ogni lunedì, sito che risponde
  dopo la pubblicazione, errori nascosti nelle pagine, limiti alla lunghezza del codice.

### Corretto

- 26/12 — Eliminare una categoria chiede sempre dove spostare le sue spese: da Impostazioni finivano da sole nella prima.
- 26/12 — Una spesa senza data non si salva più. Con più filtri si legge "2 attivi" e non "2 attivoi".

- 25/12 — Con due schede aperte l'ultima che salvava cancellava le modifiche dell'altra. Una rimasta alla
  versione precedente non blocca più l'app.
- 25/12 — "Esporta" scarica davvero il backup. "Importa" controlla tutto il file prima di toccare i
  dati; se qualcosa va storto restano quelli di prima.
- 25/12 — Ricaricare la pagina non dà più errore 404, e i link diretti aprono la pagina giusta.
- 25/12 — L'app si apre senza rete già dopo la prima visita, anche se non la si usa da giorni.
- 25/12 — La Home mostra il bilancio complessivo, uguale a quello delle Spese: saldare un debito del
  mese prima non lo capovolge più. I saldi non contano come spese del mese.
- 25/12 — Una divisione con percentuale 0% non diventa più 50%.
- 25/12 — Nelle Statistiche marzo ha 31 giorni anche con il cambio dell'ora.
- 25/12 — Le spese ricorrenti si recuperano anche dopo mesi senza aprire l'app, e mantengono il loro
  giorno invece di finire tutte al primo del mese.
- 25/12 — Non si può più prendere il nome di un'altra persona da Profilo, menu laterale o Benvenuto:
  prima le spese dei due si mescolavano.
- 25/12 — Chi ha conti aperti non si può eliminare finché non sono saldati.
- 25/12 — I pulsanti della schermata di errore riportano dentro l'app invece che a una pagina inesistente.
- 25/12 — Nel calendario ogni giorno mostra se l'attività è stata fatta in quel giorno (o in quella
  settimana, o in quel mese). Si spunta solo il periodo in corso.
- 25/12 — Un'attività mensile del 31 nei mesi corti cade l'ultimo giorno. Quelle finite non compaiono
  più in Home.
- 25/12 — Grassetti, margini, angoli dei pannelli e limiti dei campi tornano a funzionare: la nuova
  versione di MUI li ignorava in tutta l'app. Le emoji composte non vengono tagliate.
- 25/12 — Con tre o più persone ogni spesa mostra la quota di tutti, e la Home tutti i debiti: prima
  90 € divisi in tre sembravano 45 a testa.
- 25/12 — Eliminare una persona non nasconde più i debiti e non lascia nomi senza padrone: nello
  storico resta "(eliminato)", e se torna ritrova tutto.
- 25/12 — Il CSV delle spese regge virgolette e virgole, e un testo che inizia con `=` non diventa una
  formula in Excel.
- 25/12 — Una categoria chiamata "saldo" non viene più scambiata per un pareggio.

### Sicurezza

- 25/12 — L'app esegue solo il proprio codice e non carica niente da altri siti (Content Security Policy).
  Fa eccezione la pagina della sincronizzazione, che si collega all'indirizzo scelto da chi la usa.
- 25/12 — Aggiornate le librerie con vulnerabilità note, tra cui React Router.
- 25/12 — "Importa" rifiuta anche i colori non validi.

### Modificato

- 26/12 — Codice più corto e diviso in pezzi riusati, con lo stesso aspetto. I nomi delle persone hanno ovunque il limite di
  20 caratteri.
- 25/12 — Accessibilità WCAG 2.2 AA: ogni pulsante ha un nome per VoiceOver, i colori si leggono sempre
  (anche arancione e azzurro, in chiaro e in scuro), niente da toccare sotto i 44 px.
- 25/12 — La barra in basso e le schede della Home sono link veri.
- 25/12 — Nel menu laterale i colori già presi da altri non si possono scegliere, come nella pagina Tema.
- 25/12 — I dati sono legati alle persone e non ai nomi, e gli importi sono in centesimi. La conversione è
  automatica al primo avvio; i dati di prima restano in una copia sul telefono.
- 25/12 — Vite e Vitest al posto di Create React App; TypeScript per la logica; ESLint e Prettier.
- 25/12 — Ogni pull request passa anche da Lighthouse, controllo delle librerie e prove su Safari simulato.
- 25/12 — Statistiche mostra le quote delle spese del mese, senza i saldi: per i debiti si guarda la Home.
- 25/12 — Al primo avvio l'app è vuota: niente più persone, spese e attività d'esempio.
