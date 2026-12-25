const VERSIONE = 1;
const FREQUENZE = ['giornaliera', 'settimanale', 'mensile', 'specifica'];

// Il file può contenere qualsiasi cosa
type Oggetto = Record<string, unknown>;
type Backup = { versione: number; esportato: string; dati: Oggetto };

const testo = (v: unknown): v is string => typeof v === 'string' && v !== '';
const id = (v: unknown) => testo(v) || Number.isFinite(v); // le prime versioni usavano numeri
const elenco = (valido: (x: Oggetto) => boolean) => (v: unknown) =>
  Array.isArray(v) && v.every((x) => x && typeof x === 'object' && valido(x));

// Date.parse da solo accetta il 30 febbraio
const data = (v: unknown) =>
  testo(v) &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(v)) &&
  new Date(v).toISOString().startsWith(v);

const COLORI = ['coloreAvatar', 'coloreApp', 'coloreSecondario'];
const utente = (u: Oggetto) =>
  testo(u.id) &&
  testo(u.nome) &&
  COLORI.every((c) => u[c] === undefined || /^#[0-9a-f]{6}$/i.test(String(u[c])));
const spesa = (s: Oggetto) =>
  id(s.id) &&
  typeof s.descrizione === 'string' &&
  Number.isFinite(s.importo) &&
  testo(s.pagatore) &&
  (s.data === '' || data(s.data)) &&
  (s.partecipanti === undefined || (Array.isArray(s.partecipanti) && s.partecipanti.every(testo)));
const attivita = (a: Oggetto) =>
  id(a.id) && testo(a.titolo) && testo(a.assegnato) && testo(a.frequenza) && FREQUENZE.includes(a.frequenza);

const idDiversi = (v: Oggetto[]) => v.length > 0 && new Set(v.map((u) => u.id)).size === v.length;

// Per ogni chiave salvata, il controllo da superare prima di ripristinarla
const CHIAVI: Record<string, (v: unknown) => boolean> = {
  casaapp_utenti: (v) => elenco(utente)(v) && idDiversi(v as Oggetto[]),
  casaapp_utente: testo,
  casaapp_spese: elenco(spesa),
  casaapp_attivita: elenco(attivita),
  casaapp_storico_attivita: elenco((s) => data(s.data)),
  casaapp_impostazioni: (v) => !!v && elenco((c) => testo(c.nome))((v as Oggetto).categorie),
  casaapp_ultimo_reset: testo,
  casaapp_ultima_espansione_ricorrenti: testo,
};

// Salvate come testo semplice, non come JSON
const DI_TESTO = ['casaapp_utente', 'casaapp_ultimo_reset', 'casaapp_ultima_espansione_ricorrenti'];

export function creaBackup(): Backup {
  const dati: Oggetto = {};
  Object.keys(CHIAVI).forEach((k) => {
    const valore = localStorage.getItem(k);
    if (valore !== null) dati[k] = DI_TESTO.includes(k) ? valore : JSON.parse(valore);
  });
  return { versione: VERSIONE, esportato: new Date().toISOString(), dati };
}

export function leggiBackup(contenuto: string): Backup {
  try {
    const backup = JSON.parse(contenuto);
    const presenti = Object.keys(CHIAVI).filter((k) => backup.dati[k] !== undefined);
    if (backup.versione === VERSIONE && presenti.length && presenti.every((k) => CHIAVI[k](backup.dati[k])))
      return backup;
  } catch {
    // l'errore è lo stesso per ogni file che non va
  }
  throw new Error('File non valido o corrotto.');
}

export function ripristinaBackup({ dati }: Pick<Backup, 'dati'>) {
  const chiavi = Object.keys(CHIAVI).filter((k) => dati[k] !== undefined);
  const prima = chiavi.map((k) => [k, localStorage.getItem(k)] as const);
  try {
    chiavi.forEach((k) =>
      localStorage.setItem(k, DI_TESTO.includes(k) ? String(dati[k]) : JSON.stringify(dati[k])),
    );
  } catch (e) {
    chiavi.forEach((k) => localStorage.removeItem(k));
    prima.forEach(([k, v]) => v !== null && localStorage.setItem(k, v));
    throw e;
  }
}
