// I dati come sono salvati sul telefono. Le date sono 'AAAA-MM-GG'.

export type Utente = {
  id: string;
  nome: string;
  coloreAvatar?: string;
  coloreApp?: string;
  coloreSecondario?: string;
  modalita?: 'light' | 'dark' | 'auto';
};

export type Divisione = 'equa' | 'metà' | 'tutto_mio' | 'tutto_altro' | 'percentuale';

export type Spesa = {
  id: string | number; // le prime versioni usavano numeri
  descrizione: string;
  importo: number;
  data: string;
  categoria: string;
  pagatore: string;
  altroUtente?: string;
  partecipanti?: string[];
  divisione?: Divisione;
  percentuale?: number;
  ricorrente?: boolean;
  giornoRicorrenza?: number;
  tipo?: 'saldo';
};

export type Frequenza = 'giornaliera' | 'settimanale' | 'mensile' | 'specifica';

export type Attivita = {
  id: string | number;
  titolo: string;
  frequenza: Frequenza;
  giornoSettimana?: number | null;
  giornoMese?: number | null;
  dataSpecifica?: string | null;
  dataFine?: string | null;
  assegnato: string;
  completato: boolean;
  completatoDa?: string | null;
};

export type Completamento = { id: string | number; taskId: string | number; data: string };
