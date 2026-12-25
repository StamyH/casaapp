const VERSIONE = 1;
const FREQUENZE = ['giornaliera', 'settimanale', 'mensile', 'specifica'];

const testo = v => typeof v === 'string' && v !== '';
const id = v => testo(v) || Number.isFinite(v); // le prime versioni usavano numeri
const elenco = valido => v => Array.isArray(v) && v.every(x => x && typeof x === 'object' && valido(x));

// Date.parse da solo accetta il 30 febbraio
const data = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

const utente = u => testo(u.id) && testo(u.nome);
const spesa = s => id(s.id) && typeof s.descrizione === 'string' && Number.isFinite(s.importo) && testo(s.pagatore) &&
  (s.data === '' || data(s.data)) &&
  (s.partecipanti === undefined || (Array.isArray(s.partecipanti) && s.partecipanti.every(testo)));
const attivita = a => id(a.id) && testo(a.titolo) && testo(a.assegnato) && FREQUENZE.includes(a.frequenza);

// Per ogni chiave salvata, il controllo da superare prima di ripristinarla
const CHIAVI = {
  casaapp_utenti: v => elenco(utente)(v) && v.length > 0 && new Set(v.map(u => u.id)).size === v.length,
  casaapp_utente: testo,
  casaapp_spese: elenco(spesa),
  casaapp_attivita: elenco(attivita),
  casaapp_storico_attivita: elenco(s => data(s.data)),
  casaapp_impostazioni: v => !!v && elenco(c => testo(c.nome))(v.categorie),
  casaapp_ultimo_reset: testo,
  casaapp_ultima_espansione_ricorrenti: testo,
};

// Salvate come testo semplice, non come JSON
const DI_TESTO = ['casaapp_utente', 'casaapp_ultimo_reset', 'casaapp_ultima_espansione_ricorrenti'];

export function creaBackup() {
  const dati = {};
  Object.keys(CHIAVI).forEach(k => {
    const valore = localStorage.getItem(k);
    if (valore !== null) dati[k] = DI_TESTO.includes(k) ? valore : JSON.parse(valore);
  });
  return { versione: VERSIONE, esportato: new Date().toISOString(), dati };
}

export function leggiBackup(contenuto) {
  try {
    const backup = JSON.parse(contenuto);
    const presenti = Object.keys(CHIAVI).filter(k => backup.dati[k] !== undefined);
    if (backup.versione === VERSIONE && presenti.length && presenti.every(k => CHIAVI[k](backup.dati[k]))) return backup;
  } catch {}
  throw new Error('File non valido o corrotto.');
}

export function ripristinaBackup({ dati }) {
  const chiavi = Object.keys(CHIAVI).filter(k => dati[k] !== undefined);
  const prima = chiavi.map(k => [k, localStorage.getItem(k)]);
  try {
    chiavi.forEach(k => localStorage.setItem(k, DI_TESTO.includes(k) ? dati[k] : JSON.stringify(dati[k])));
  } catch (e) {
    chiavi.forEach(k => localStorage.removeItem(k));
    prima.forEach(([k, v]) => v !== null && localStorage.setItem(k, v));
    throw e;
  }
}
