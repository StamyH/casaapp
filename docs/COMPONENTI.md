# Componenti

Prima di scrivere un pezzo nuovo, guarda se c'è già qui.

## Dove sta cosa

| Cartella | Contenuto |
| --- | --- |
| `src/pages/` | una pagina per indirizzo: mette insieme i pezzi |
| `src/components/<Pagina>/` | i pezzi usati solo da quella pagina; `Menu/` è il menu laterale |
| `src/components/` | i pezzi usati da più pagine |
| `src/context/` | i dati salvati e le funzioni che li cambiano |
| `src/hooks/` | logica con stato usata da più componenti |
| `src/utils/` | calcoli senza React, in TypeScript |

## Pezzi condivisi

| Componente | A cosa serve |
| --- | --- |
| `Riga` | elementi in fila; con `larga` vanno ai due estremi |
| `SchedaColorata` | la scheda con la sfumatura |
| `Finestra` | conferma o breve modulo; `pericolo` per ciò che elimina |
| `FinestraNome` | nome di una persona, con limite e doppioni |
| `Pannello` | il pannello dal basso di spese e attività: chiede conferma prima di perdere modifiche |
| `Scelta`, `Tendina` | una scelta tra poche o tra molte voci |
| `Filtri` | ricerca e filtri, con `useFiltri` |
| `Scorri` | avanti e indietro tra i mesi |
| `BottoneAggiungi`, `BottoneFile` | il "+" in basso; scegliere un file |
| `Apribile`, `ChipRimovibile`, `AvatarPersona`, `Vuoto` | parte che si apre, etichetta con ✕, avatar, elenco vuoto |

## Dati

| Context | Cosa tiene |
| --- | --- |
| `AppContext` | persone e chi sta usando l'app |
| `SpeseContext` | spese, saldi e spese ricorrenti |
| `AttivitaContext` | attività e storico di ciò che è stato fatto |
| `ListaContext` | lista della spesa |
| `ImpostazioniContext` | nome della casa, primo giorno della settimana, categorie |
| `AvvisiContext` | l'avviso in basso, anche con "Annulla" |

| Hook | A cosa serve |
| --- | --- |
| `useLocalStorage` | salva sul telefono e resta uguale tra due schede |
| `useModulo` | campi, errori e "modifiche non salvate" di un modulo |
| `useFiltri` | filtri scritti e filtri applicati |
| `useCategorie` | categorie, icone, budget |
| `useFoto` | la foto di uno scontrino |
