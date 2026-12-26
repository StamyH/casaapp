import { converti, formatoVecchio } from './conversione';
import { salvaFoto, tutteLeFoto, type Foto } from './foto';

const VERSIONE = 2;
const FREQUENZE = ['giornaliera', 'settimanale', 'mensile', 'specifica'];

// Il file può contenere qualsiasi cosa
type Oggetto = Record<string, unknown>;
type Controlli = Record<string, (v: unknown) => boolean>;
type Backup = { versione: number; esportato: string; dati: Oggetto; foto?: Foto };

const testo = (v: unknown): v is string => typeof v === 'string' && v !== '';
const testoONullo = (v: unknown) => v === null || testo(v);
const id = (v: unknown) => testo(v) || Number.isFinite(v); // le prime versioni usavano numeri
const elenco = (valido: (x: Oggetto) => boolean) => (v: unknown) =>
  Array.isArray(v) && v.every((x) => !!x && typeof x === 'object' && valido(x as Oggetto));
const testi = (v: unknown) => Array.isArray(v) && v.every(testo);

// Date.parse da solo accetta il 30 febbraio
const data = (v: unknown) =>
  testo(v) &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(v)) &&
  new Date(v).toISOString().startsWith(v);

const immagine = (v: unknown) => testo(v) && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v);
const colore = (v: unknown) => v === undefined || (testo(v) && /^#[0-9a-f]{6}$/i.test(v));

const COLORI = ['coloreAvatar', 'coloreApp', 'coloreSecondario'];
const utente = (u: Oggetto) => testo(u.id) && testo(u.nome) && COLORI.every((c) => colore(u[c]));
const utenti = (v: unknown) =>
  elenco(utente)(v) &&
  (v as Oggetto[]).some((u) => !u.eliminato) &&
  new Set((v as Oggetto[]).map((u) => u.id)).size === (v as Oggetto[]).length;

const spesa = (s: Oggetto) => typeof s.descrizione === 'string' && (s.data === '' || data(s.data));
const attivita = (a: Oggetto) => testo(a.titolo) && testo(a.frequenza) && FREQUENZE.includes(a.frequenza);

const COMUNI: Controlli = {
  casaapp_utenti: utenti,
  casaapp_utente: testo,
  casaapp_lista: elenco((v) => testo(v.id) && testo(v.nome) && typeof v.presa === 'boolean'),
  casaapp_impostazioni: (v) =>
    !!v &&
    elenco((c) => testo(c.nome) && (c.budget === undefined || Number.isInteger(c.budget)))(
      (v as Oggetto).categorie,
    ),
  casaapp_ultima_espansione_ricorrenti: testo,
};

// Per ogni versione, le chiavi salvate e il controllo da superare prima di ripristinarle
const CONTROLLI: Record<number, Controlli> = {
  1: {
    ...COMUNI,
    casaapp_spese: elenco(
      (s) =>
        spesa(s) &&
        id(s.id) &&
        Number.isFinite(s.importo) &&
        testo(s.pagatore) &&
        (s.partecipanti === undefined || testi(s.partecipanti)),
    ),
    casaapp_attivita: elenco((a) => attivita(a) && id(a.id) && testo(a.assegnato)),
    casaapp_storico_attivita: elenco((c) => data(c.data)),
    casaapp_ultimo_reset: testo,
  },
  2: {
    ...COMUNI,
    casaapp_spese: elenco(
      (s) =>
        spesa(s) &&
        testo(s.id) &&
        Number.isInteger(s.centesimi) &&
        testo(s.pagatoreId) &&
        testi(s.partecipantiId) &&
        (s.partecipantiId as unknown[]).length > 0,
    ),
    casaapp_attivita: elenco(
      (a) =>
        attivita(a) &&
        testo(a.id) &&
        testoONullo(a.assegnatoId) &&
        [undefined, true, false].includes(a.aTurno as boolean),
    ),
    casaapp_storico_attivita: elenco(
      (c) => testo(c.id) && testo(c.taskId) && testoONullo(c.utenteId) && data(c.data),
    ),
  },
};

// Salvate come testo semplice, non come JSON
const DI_TESTO = ['casaapp_utente', 'casaapp_ultimo_reset', 'casaapp_ultima_espansione_ricorrenti'];
const CHIAVE_VERSIONE = 'casaapp_versione';

const leggiValore = (k: string, valore: string): unknown => {
  if (DI_TESTO.includes(k)) return valore;
  try {
    return JSON.parse(valore);
  } catch {
    return undefined; // illeggibile: l'app lo tratta come assente
  }
};

const leggiDati = (versione: number) => {
  const dati: Oggetto = {};
  Object.keys(CONTROLLI[versione]).forEach((k) => {
    const valore = localStorage.getItem(k);
    if (valore !== null) dati[k] = leggiValore(k, valore);
  });
  return dati;
};

// Scrive tutto o niente
function scrivi(valori: Record<string, string>) {
  const prima = Object.keys(valori).map((k) => [k, localStorage.getItem(k)] as const);
  try {
    Object.entries(valori).forEach(([k, v]) => localStorage.setItem(k, v));
  } catch (e) {
    prima.forEach(([k]) => localStorage.removeItem(k));
    prima.forEach(([k, v]) => v !== null && localStorage.setItem(k, v));
    throw e;
  }
}

const daScrivere = (dati: Oggetto) => ({
  ...Object.fromEntries(
    Object.keys(CONTROLLI[VERSIONE])
      .filter((k) => dati[k] !== undefined)
      .map((k) => [k, DI_TESTO.includes(k) ? String(dati[k]) : JSON.stringify(dati[k])]),
  ),
  [CHIAVE_VERSIONE]: String(VERSIONE),
});

export async function creaBackup(): Promise<Backup> {
  const dati = leggiDati(VERSIONE);
  const conFoto = ((dati.casaapp_spese ?? []) as Oggetto[]).filter((s) => s.foto).map((s) => String(s.id));
  return {
    versione: VERSIONE,
    esportato: new Date().toISOString(),
    dati,
    ...(conFoto.length && { foto: await tutteLeFoto(conFoto) }),
  };
}

export function leggiBackup(contenuto: string): Backup {
  try {
    const { versione, esportato, dati, foto = {} } = JSON.parse(contenuto) as Backup;
    if (versione !== 1 && versione !== VERSIONE) throw new Error();
    const controlli = CONTROLLI[versione];
    const valido = Object.entries(controlli).every(([k, ok]) => dati[k] === undefined || ok(dati[k]));
    if (valido && !!dati.casaapp_utenti && Object.values(foto).every(immagine))
      return { versione: VERSIONE, esportato, dati: versione === 1 ? converti(dati) : dati, foto };
  } catch {
    // l'errore è lo stesso per ogni file che non va
  }
  throw new Error('File non valido o corrotto.');
}

// Prima le foto: se poi i dati non si scrivono, quelle in più si tolgono al prossimo avvio
export async function ripristinaBackup({ dati, foto = {} }: Pick<Backup, 'dati' | 'foto'>) {
  if (Object.keys(foto).length) await salvaFoto(foto);
  scrivi(daScrivere(dati));
}

// All'avvio porta i dati di una versione precedente al formato di oggi
export function aggiornaDati() {
  const aggiornati = localStorage.getItem(CHIAVE_VERSIONE) === String(VERSIONE);
  if (aggiornati && !Object.entries(leggiDati(VERSIONE)).some(([k, v]) => formatoVecchio(k, v))) return;
  const vecchie = Object.keys(CONTROLLI[1]).filter((k) => localStorage.getItem(k) !== null);
  if (!vecchie.length) return localStorage.setItem(CHIAVE_VERSIONE, String(VERSIONE));
  const copia = Object.fromEntries(vecchie.map((k) => [k, localStorage.getItem(k)]));
  scrivi({
    casaapp_copia_v1: localStorage.getItem('casaapp_copia_v1') ?? JSON.stringify(copia),
    ...daScrivere(converti(leggiDati(1))),
  });
}
