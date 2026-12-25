const VERSIONE = 1;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

const testo = v => typeof v === 'string' && v !== '';
const elenco = valido => v => Array.isArray(v) && v.every(x => x && typeof x === 'object' && valido(x));

// Per ogni chiave salvata, il controllo da superare prima di ripristinarla
const CHIAVI = {
  casaapp_utenti: elenco(u => testo(u.id) && testo(u.nome)),
  casaapp_utente: testo,
  casaapp_spese: elenco(s => typeof s.descrizione === 'string' && Number.isFinite(s.importo) && (s.data === '' || DATA.test(s.data))),
  casaapp_attivita: elenco(a => testo(a.titolo) && testo(a.frequenza)),
  casaapp_storico_attivita: elenco(s => DATA.test(s.data)),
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
