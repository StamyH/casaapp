# Codice più semplice e controlli automatici

_Data: 26/12/2026 · Stato: fatto_

**Obiettivo:** meno codice e pezzi corti, senza cambiare l'aspetto, e controlli che trovano da soli gli errori.

| Scelta | Perché |
| --- | --- |
| Pezzi condivisi al posto di copie | finestre, pannelli, filtri e scelte erano scritti più volte |
| Calcoli fuori dalle pagine, in `src/utils/` | si provano senza browser |
| Limiti in ESLint: 120 righe per funzione, 250 per file, complessità 12 | il codice non può tornare lungo |
| Ogni prova nel browser fallisce se la pagina dà un errore nascosto | un errore può non vedersi |
| CodeQL e controllo delle dipendenze ogni lunedì | un problema può nascere anche senza modifiche |
| Dopo la pubblicazione si controlla che il sito risponda | una pubblicazione riuscita può dare un sito rotto |
| Push diretto su `main` bloccato in locale | `main` è l'app sui telefoni |

**Verifica:** 118 schermate fotografate prima e dopo, chiare e scure.

**Escluso:** la sincronizzazione, che non è stata toccata né controllata.
