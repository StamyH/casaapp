import type { Attivita, AttivitaDiOggi, Completamento, Divisione, Frequenza, Spesa, Utente } from '../tipi';

export const NOME_DOPPIO = 'Esiste già un utente con questo nome';

// Formatta un oggetto Date come stringa YYYY-MM-DD nel fuso locale
export const formatoData = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// Restituisce la data odierna come stringa YYYY-MM-DD nel fuso locale
// (evita il bug UTC di toISOString() che a mezzanotte può dare ieri)
export const oggiLocale = () => formatoData(new Date());

// Da centesimi a euro, es. 8550 → "85,50 €"
export const formattaImporto = (centesimi: number) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(Math.round(centesimi) / 100);

// Formatta una data in formato italiano
// es. "2024-01-15" → "15 gen 2024"
export const formattaData = (dateStr: string) =>
  new Date(dateStr + 'T00:00:00').toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

// La quota di ogni partecipante, in centesimi. Non si arrotonda qui, altrimenti con tante
// spese gli arrotondamenti si sommerebbero nel bilancio.
export const calcolaQuote = ({
  centesimi,
  pagatoreId,
  partecipantiId,
  divisione,
  percentuale,
}: Pick<Spesa, 'centesimi' | 'pagatoreId' | 'partecipantiId' | 'divisione' | 'percentuale'>) => {
  const perc = percentuale ?? 50;
  const altri = partecipantiId.filter((p) => p !== pagatoreId).length || 1;
  const uguale = centesimi / partecipantiId.length;
  const parti: Partial<Record<Divisione, [number, number]>> = {
    tutto_mio: [centesimi, 0],
    tutto_altro: [0, centesimi / altri],
    percentuale: [(centesimi * perc) / 100, (centesimi * (100 - perc)) / 100 / altri],
  };
  const [sua, altrui] = parti[divisione ?? 'metà'] ?? [uguale, uguale];
  return Object.fromEntries(partecipantiId.map((p) => [p, p === pagatoreId ? sua : altrui]));
};

// I saldi sono pareggi di debito, non spese reali
export const isSaldo = (spesa: Pick<Spesa, 'tipo'>) => spesa.tipo === 'saldo';

export type Debito = { debitoreId: string; creditoreId: string; centesimi: number };

// Chi deve quanto a chi, con meno passaggi possibile
export const calcolaDebiti = (spese: Spesa[], persone: Utente[]): Debito[] => {
  const netti = Object.fromEntries(persone.map((p) => [p.id, 0]));
  spese.forEach((spesa) => {
    Object.entries(calcolaQuote(spesa)).forEach(([id, quota]) => {
      if (id === spesa.pagatoreId) return;
      netti[spesa.pagatoreId] = (netti[spesa.pagatoreId] ?? 0) + quota;
      netti[id] = (netti[id] ?? 0) - quota;
    });
  });

  // Sotto il centesimo è solo arrotondamento
  const debiti: Debito[] = [];
  for (;;) {
    const creditoreId = Object.keys(netti).reduce((a, b) => (netti[a] >= netti[b] ? a : b), '');
    const debitoreId = Object.keys(netti).reduce((a, b) => (netti[a] <= netti[b] ? a : b), '');
    if (!(netti[creditoreId] > 1 && netti[debitoreId] < -1)) return debiti;
    const importo = Math.min(netti[creditoreId], -netti[debitoreId]);
    debiti.push({ debitoreId, creditoreId, centesimi: Math.round(importo) });
    netti[creditoreId] -= importo;
    netti[debitoreId] += importo;
  }
};

// Se la persona deve o deve ricevere qualcosa: eliminarla lascerebbe il debito in sospeso
export const haContiAperti = (spese: Spesa[], persone: Utente[], id: string) =>
  calcolaDebiti(spese, persone).some((d) => d.debitoreId === id || d.creditoreId === id);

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

// La spunta che vale per quella data, se c'è
export const completamentoDel = (task: Attivita, storico: Completamento[], dataStr: string) =>
  storico.findLast(
    (c) => c.taskId === task.id && periodo(task.frequenza, c.data) === periodo(task.frequenza, dataStr),
  );

// A chi tocca: la persona dopo l'ultima che l'ha fatta. Nel periodo già fatto resta chi l'ha fatta
export const diTurno = (task: Attivita, storico: Completamento[], persone: Utente[], oggi: string) => {
  const fatte = storico.filter((c) => c.taskId === task.id);
  const adesso = completamentoDel(task, storico, oggi);
  if (adesso && persone.some((p) => p.id === adesso.utenteId && !p.eliminato)) return adesso.utenteId;
  const ultima = fatte.filter((c) => c !== adesso).at(-1);
  const dopo = persone.findIndex((p) => p.id === ultima?.utenteId) + 1;
  return [...persone.slice(dopo), ...persone.slice(0, dopo)].find((p) => !p.eliminato)?.id ?? null;
};

// Le attività di una data, senza quelle a data specifica scadute e non fatte
export const getAttivitaPerData = (attivita: AttivitaDiOggi[], dataStr: string) => {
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
