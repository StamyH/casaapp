// I dati come sono salvati sul telefono (formato 2). Le date sono 'AAAA-MM-GG'.

export type Utente = {
  id: string;
  nome: string;
  coloreAvatar?: string;
  coloreApp?: string;
  coloreSecondario?: string;
  modalita?: 'light' | 'dark' | 'auto';
  eliminato?: true; // resta per dare un nome allo storico
};

export type Divisione = 'equa' | 'metà' | 'tutto_mio' | 'tutto_altro' | 'percentuale';

export type Spesa = {
  id: string;
  descrizione: string;
  centesimi: number;
  data: string;
  categoria: string;
  pagatoreId: string;
  partecipantiId: string[]; // chi ha pagato compreso
  divisione?: Divisione;
  percentuale?: number; // la parte di chi ha pagato
  ricorrente?: boolean;
  giornoRicorrenza?: number;
  tipo?: 'saldo';
  foto?: boolean; // l'immagine sta in IndexedDB
};

export type Frequenza = 'giornaliera' | 'settimanale' | 'mensile' | 'specifica';

export type Attivita = {
  id: string;
  titolo: string;
  frequenza: Frequenza;
  giornoSettimana?: number | null;
  giornoMese?: number | null;
  dataSpecifica?: string | null;
  dataFine?: string | null;
  assegnatoId: string | null; // null = tutti
  aTurno?: boolean; // passa alla persona dopo ogni volta che è fatta
  priorita?: 'alta' | 'media' | 'bassa';
};

// Con lo stato di oggi, ricavato dallo storico. A turno, assegnatoId è chi tocca adesso
export type AttivitaDiOggi = Attivita & { completato: boolean; completatoDaId: string | null };

export type Completamento = {
  id: string;
  taskId: string;
  titolo: string;
  utenteId: string | null;
  data: string;
};
