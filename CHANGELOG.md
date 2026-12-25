# Changelog

Tutte le modifiche importanti, con la data in cui sono state fatte.
Formato: [Keep a Changelog](https://keepachangelog.com/it-IT/1.1.0/).

## [Non pubblicato]

### Corretto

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

### Modificato

- 25/12 — Statistiche mostra le quote delle spese del mese, senza i saldi: per i debiti si guarda la Home.
- 25/12 — Al primo avvio l'app è vuota: niente più persone, spese e attività d'esempio.
