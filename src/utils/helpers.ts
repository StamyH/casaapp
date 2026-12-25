import type { Attivita, Completamento, Divisione, Frequenza, Spesa, Utente } from '../tipi';

// Palette colori disponibili per il tema utente
export const COLORI_TEMA = [
  { valore: '#5C6BC0', secondario: '#26A69A', nome: 'Indaco' },
  { valore: '#26A69A', secondario: '#42A5F5', nome: 'Verde acqua' },
  { valore: '#FF7043', secondario: '#EC407A', nome: 'Arancione' },
  { valore: '#EC407A', secondario: '#AB47BC', nome: 'Rosa' },
  { valore: '#AB47BC', secondario: '#5C6BC0', nome: 'Viola' },
  { valore: '#42A5F5', secondario: '#26A69A', nome: 'Azzurro' },
];

export const NOME_DOPPIO = 'Esiste già un utente con questo nome';

// Formatta un oggetto Date come stringa YYYY-MM-DD nel fuso locale
export const formatoData = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// Restituisce la data odierna come stringa YYYY-MM-DD nel fuso locale
// (evita il bug UTC di toISOString() che a mezzanotte può dare ieri)
export const oggiLocale = () => formatoData(new Date());

// Formatta un numero come importo in euro
// es. 85.5 → "€ 85,50"
export const formattaImporto = (n: number) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n);

// Formatta una data in formato italiano
// es. "2024-01-15" → "15 gen 2024"
export const formattaData = (dateStr: string) =>
  new Date(dateStr + 'T00:00:00').toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

// Calcola la quota di ogni utente per una singola spesa.
// partecipantiOrAltro: array di tutti i partecipanti (incluso pagatore) OPPURE stringa del solo altroUtente (compat legacy)
// divisione: 'equa' | 'metà' | 'tutto_mio' | 'tutto_altro' | 'percentuale'
// percentuale: quota percentuale del pagatore (usata solo con 'percentuale' e 2 partecipanti)
export const calcolaQuote = (
  importo: number,
  pagatore: string,
  partecipantiOrAltro: string | string[],
  divisione: Divisione,
  percentuale = 50,
) => {
  const partecipanti =
    typeof partecipantiOrAltro === 'string' ? [pagatore, partecipantiOrAltro] : partecipantiOrAltro;

  const altri = partecipanti.filter((p) => p !== pagatore);
  const result: Record<string, number> = {};

  switch (divisione) {
    case 'equa':
    case 'metà': {
      const quota = importo / partecipanti.length;
      partecipanti.forEach((p) => {
        result[p] = quota;
      });
      break;
    }
    case 'tutto_mio':
      partecipanti.forEach((p) => {
        result[p] = p === pagatore ? importo : 0;
      });
      break;
    case 'tutto_altro':
      partecipanti.forEach((p) => {
        result[p] = p === pagatore ? 0 : importo / (altri.length || 1);
      });
      break;
    case 'percentuale':
      result[pagatore] = (importo * percentuale) / 100;
      altri.forEach((p) => {
        result[p] = (importo - result[pagatore]) / (altri.length || 1);
      });
      break;
    default: {
      const quota = importo / partecipanti.length;
      partecipanti.forEach((p) => {
        result[p] = quota;
      });
    }
  }

  return result;
};

// I saldi sono pareggi di debito, non spese reali
export const isSaldo = (spesa: Pick<Spesa, 'tipo' | 'categoria'>) =>
  spesa.tipo === 'saldo' || spesa.categoria === 'saldo';

// Calcola il bilancio complessivo per tutti gli utenti.
// Restituisce: debitore, creditore, importoDebito, bilancioPerUtente, tuttiDebiti
export const calcolaBilancio = (spese: Spesa[], utenti: Utente[] = []) => {
  const netti: Record<string, number> = {};
  utenti.forEach((u) => {
    netti[u.nome] = 0;
  });

  spese.forEach((spesa) => {
    let partecipanti = spesa.partecipanti;
    if (!partecipanti || partecipanti.length < 2) {
      const altro = spesa.altroUtente || utenti.find((u) => u.nome !== spesa.pagatore)?.nome;
      if (!altro) return;
      partecipanti = [spesa.pagatore, altro];
    }

    const quote = calcolaQuote(
      spesa.importo,
      spesa.pagatore,
      partecipanti,
      spesa.divisione || 'equa',
      spesa.percentuale ?? 50,
    );

    partecipanti.forEach((p) => {
      if (p === spesa.pagatore) return;
      const quota = quote[p] || 0;
      if (netti[spesa.pagatore] !== undefined) netti[spesa.pagatore] += quota;
      if (netti[p] !== undefined) netti[p] -= quota;
    });
  });

  // Calcola tutte le coppie debitore/creditore con algoritmo greedy
  const tuttiDebiti: { debitore: string; creditore: string; importo: number }[] = [];
  const copia = { ...netti };
  let creditori = Object.keys(copia).filter((n) => copia[n] > 0.01);
  let debitori = Object.keys(copia).filter((n) => copia[n] < -0.01);
  while (creditori.length && debitori.length) {
    const cred = creditori.reduce((max, nome) => (copia[max] > copia[nome] ? max : nome));
    const debt = debitori.reduce((min, nome) => (copia[min] < copia[nome] ? min : nome));
    const importo = Math.min(copia[cred], Math.abs(copia[debt]));
    tuttiDebiti.push({ debitore: debt, creditore: cred, importo: Math.round(importo * 100) / 100 });
    copia[cred] -= importo;
    copia[debt] += importo;
    creditori = Object.keys(copia).filter((n) => copia[n] > 0.01);
    debitori = Object.keys(copia).filter((n) => copia[n] < -0.01);
  }

  const nomi = Object.keys(netti);
  if (nomi.length < 2 || tuttiDebiti.length === 0) {
    return { debitore: null, creditore: null, importoDebito: 0, bilancioPerUtente: netti, tuttiDebiti: [] };
  }

  return {
    debitore: tuttiDebiti[0].debitore,
    creditore: tuttiDebiti[0].creditore,
    importoDebito: tuttiDebiti[0].importo,
    bilancioPerUtente: netti,
    tuttiDebiti,
  };
};

// Se la persona deve o deve ricevere qualcosa: eliminarla farebbe sparire il debito
export const haContiAperti = (spese: Spesa[], utenti: Utente[], nome: string) =>
  calcolaBilancio(spese, utenti).tuttiDebiti.some((d) => d.debitore === nome || d.creditore === nome);

// Se l'attività è prevista in quella data (AAAA-MM-GG). Le mensili del 29, 30 o 31
// nei mesi più corti cadono l'ultimo giorno.
export const cadeIl = (task: Attivita, dataStr: string) => {
  if (task.frequenza === 'specifica') return task.dataSpecifica === dataStr;
  if (task.dataFine && task.dataFine < dataStr) return false;

  const d = new Date(dataStr + 'T00:00:00');
  const ultimo = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  if (task.frequenza === 'giornaliera') return true;
  if (task.frequenza === 'settimanale') return task.giornoSettimana === d.getDay();
  if (task.frequenza === 'mensile') return Math.min(task.giornoMese ?? 1, ultimo) === d.getDate();
  return false;
};

// L'intervallo in cui basta completare l'attività una volta: il giorno, la settimana
// (indicata dal suo lunedì), il mese, o sempre per quelle a data specifica
export const periodo = (frequenza: Frequenza, dataStr: string) => {
  if (frequenza === 'giornaliera') return dataStr;
  if (frequenza === 'mensile') return dataStr.slice(0, 7);
  if (frequenza !== 'settimanale') return 'unica';
  const d = new Date(dataStr + 'T00:00:00');
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return formatoData(d);
};

// Se l'attività risulta fatta nel periodo di quella data. "completato" vale solo per il
// periodo di oggi; per gli altri si guarda lo storico.
export const completataIl = (task: Attivita, storico: Completamento[], dataStr: string, oggiStr: string) => {
  const cercato = periodo(task.frequenza, dataStr);
  if (cercato === periodo(task.frequenza, oggiStr)) return task.completato;
  return storico.some((s) => s.taskId === task.id && periodo(task.frequenza, s.data) === cercato);
};

// Le attività di una data, senza quelle a data specifica scadute e non fatte
export const getAttivitaPerData = (attivita: Attivita[], dataStr: string) => {
  const oggi = oggiLocale();
  return attivita.filter(
    (t) => cadeIl(t, dataStr) && !(t.frequenza === 'specifica' && t.dataSpecifica! < oggi && !t.completato),
  );
};

// Quante volte un'attività andava fatta nel mese (0–11), contando solo fino a oggi
export const calcolaAttesi = (task: Attivita, anno: number, mese: number, oggiStr: string) => {
  const primo = formatoData(new Date(anno, mese, 1));
  if (task.dataFine && task.dataFine < primo) return 0;

  const ultimo = new Date(anno, mese + 1, 0);
  const fine = oggiStr < formatoData(ultimo) ? new Date(oggiStr + 'T00:00:00') : ultimo;

  switch (task.frequenza) {
    case 'giornaliera':
      return fine.getDate();
    case 'settimanale': {
      let count = 0;
      for (let g = 1; g <= fine.getDate(); g++) {
        if (new Date(anno, mese, g).getDay() === task.giornoSettimana) count++;
      }
      return count;
    }
    case 'mensile':
      return 1;
    case 'specifica':
      return task.dataSpecifica?.startsWith(primo.slice(0, 7)) ? 1 : 0;
    default:
      return 0;
  }
};

// Raggruppa le spese per mese
// es. { "gennaio 2024": [...], "febbraio 2024": [...] }
export const raggruppaPerMese = (spese: Spesa[]) => {
  return spese.reduce<Record<string, Spesa[]>>((acc, spesa) => {
    const mese = new Date(spesa.data + 'T00:00:00').toLocaleDateString('it-IT', {
      month: 'long',
      year: 'numeric',
    });
    if (!acc[mese]) acc[mese] = [];
    acc[mese].push(spesa);
    return acc;
  }, {});
};
