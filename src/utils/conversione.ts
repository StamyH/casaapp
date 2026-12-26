import type { Attivita, Completamento, Spesa, Utente } from '../tipi';
import { oggiLocale, periodo } from './helpers';

// Il formato 1 può contenere di tutto: ogni campo si controlla prima di usarlo
type Vecchio = Record<string, unknown>;
type Dati = Record<string, unknown>;

const oggetti = (v: unknown) =>
  (Array.isArray(v) ? v : []).filter((x) => x && typeof x === 'object') as Vecchio[];
const testo = (v: unknown) => (typeof v === 'string' ? v : '');

// I campi che ci sono solo nel formato 2
const NUOVI: Record<string, string> = {
  casaapp_spese: 'centesimi',
  casaapp_attivita: 'assegnatoId',
  casaapp_storico_attivita: 'utenteId',
};

// Le può scrivere una scheda rimasta aperta alla versione precedente
export const formatoVecchio = (chiave: string, valore: unknown) =>
  chiave in NUOVI && oggetti(valore).some((x) => !(NUOVI[chiave] in x));

// Dal formato 1 (nomi, euro, "completato") al formato 2 (id, centesimi, spunte con la data)
export function converti(dati: Dati): Dati {
  // Un colore che non è un colore farebbe cadere la grafica: si torna a quello di partenza
  const colore = ([campo, v]: [string, unknown]) =>
    !campo.startsWith('colore') || /^#[0-9a-f]{6}$/i.test(String(v));
  const persone = oggetti(dati.casaapp_utenti).map((u) =>
    Object.fromEntries(Object.entries(u).filter(colore)),
  ) as Utente[];
  const nessuna = persone.length === 0;

  const idDi = (nome: string) => {
    const trovata = persone.find((p) => p.nome === nome);
    if (trovata) return trovata.id;
    const id = `u_${crypto.randomUUID()}`;
    persone.push({ id, nome, ...(!nessuna && { eliminato: true }) });
    return id;
  };

  // Una categoria personale può chiamarsi "saldo": in quel caso conta la descrizione
  const { categorie } = (dati.casaapp_impostazioni ?? {}) as Vecchio;
  const saldoPersonale = oggetti(categorie).some((c) => c.nome === 'saldo');
  const eSaldo = (s: Vecchio) =>
    s.tipo === 'saldo' || (s.categoria === 'saldo' && (!saldoPersonale || s.descrizione === 'Saldo debito'));

  const spese = oggetti(dati.casaapp_spese).map((s) => {
    if ('centesimi' in s) return s as unknown as Spesa;
    const { pagatore, altroUtente, partecipanti, importo, id, ...resto } = s;
    let nomi = Array.isArray(partecipanti) ? partecipanti.filter((p) => testo(p)) : [];
    // Le spese più vecchie non hanno i partecipanti: valeva l'altra persona
    if (nomi.length < 2) {
      const solaSua = nomi.length === 1 && !altroUtente && s.divisione === 'tutto_mio';
      const altro = testo(altroUtente) || persone.find((p) => !p.eliminato && p.nome !== pagatore)?.nome;
      nomi = altro && !solaSua ? [pagatore, altro] : [pagatore];
    }
    return {
      ...resto,
      id: String(id),
      centesimi: Math.round(Number(importo) * 100) || 0,
      pagatoreId: idDi(testo(pagatore)),
      partecipantiId: nomi.map((n) => idDi(testo(n))),
      ...(eSaldo(s) && { tipo: 'saldo' }),
    } as Spesa;
  });

  const storico: Completamento[] = oggetti(dati.casaapp_storico_attivita).map((c) => {
    if ('utenteId' in c) return c as unknown as Completamento;
    const nome = testo(c.completatoDa);
    return {
      id: String(c.id),
      taskId: String(c.taskId),
      titolo: testo(c.taskTitolo),
      utenteId: nome && nome !== 'sconosciuto' ? idDi(nome) : null,
      data: testo(c.data),
    };
  });

  // "completato" valeva per il periodo dell'ultimo azzeramento
  const riferimento = testo(dati.casaapp_ultimo_reset) || oggiLocale();
  const attivita = oggetti(dati.casaapp_attivita).map((a) => {
    if ('assegnatoId' in a) return a as unknown as Attivita;
    const { assegnato, completato, completatoDa, id, ...resto } = a;
    const nuova = {
      ...resto,
      id: String(id),
      assegnatoId: !testo(assegnato) || assegnato === 'entrambi' ? null : idDi(testo(assegnato)),
    } as Attivita;
    const nelPeriodo = (c: Completamento) =>
      c.taskId === nuova.id && periodo(nuova.frequenza, c.data) === periodo(nuova.frequenza, riferimento);
    if (completato && !storico.some(nelPeriodo)) {
      storico.push({
        id: crypto.randomUUID(),
        taskId: nuova.id,
        titolo: nuova.titolo,
        utenteId: testo(completatoDa) ? idDi(testo(completatoDa)) : null,
        data: riferimento,
      });
    }
    return nuova;
  });

  return {
    ...dati,
    casaapp_ultimo_reset: undefined,
    casaapp_utenti: persone,
    casaapp_spese: spese,
    casaapp_attivita: attivita,
    casaapp_storico_attivita: storico,
  };
}
