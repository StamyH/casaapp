# Fase 5 — Grafica e accessibilità

_Data: 25/12/2026 · Parte del [percorso](2026-12-25-percorso.md)._

**Obiettivo:** nessun errore WCAG 2.2 AA su tutte le pagine, in chiaro e in scuro, e niente da toccare
più piccolo di 44 px.

- [x] **1.** `tests/accessibilita.spec.js`: axe e misure su ogni pagina e sui pannelli aperti.
- [x] **2.** `src/tema.js`: tutti i colori in un posto. `leggibile()` scurisce o schiarisce il colore
  scelto quanto basta per leggerlo.
- [x] **3.** Ogni pulsante ha un nome per VoiceOver; barra in basso e schede della Home sono link veri.
- [x] **4.** Componenti comuni al posto delle copie: `AvatarPersona`, `Apribile`, `SelettoreColore`,
  `ChipRimovibile`.

Fuori: la pagina della sincronizzazione, che si rifà nella fase 4.
