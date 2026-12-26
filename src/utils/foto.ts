// Le foto degli scontrini stanno in IndexedDB: in localStorage non c'è spazio
const LATO = 1200;
const ARCHIVIO = 'foto';

export type Foto = Record<string, string>; // id della spesa → immagine

const apri = () =>
  new Promise<IDBDatabase>((ok, no) => {
    const richiesta = indexedDB.open('casaapp', 1);
    richiesta.onupgradeneeded = () => richiesta.result.createObjectStore(ARCHIVIO);
    richiesta.onsuccess = () => ok(richiesta.result);
    richiesta.onerror = () => no(richiesta.error!);
  });

// Tutto in una transazione: o riesce per intero o non cambia niente
async function esegui<T>(modo: IDBTransactionMode, lavoro: (a: IDBObjectStore) => IDBRequest<T> | void) {
  const db = await apri();
  try {
    return await new Promise<T | undefined>((ok, no) => {
      const transazione = db.transaction(ARCHIVIO, modo);
      const richiesta = lavoro(transazione.objectStore(ARCHIVIO));
      transazione.oncomplete = () => ok(richiesta?.result);
      transazione.onabort = () => no(transazione.error!);
    });
  } finally {
    db.close();
  }
}

// Ridisegnarla la rende leggera e toglie i dati nascosti, come il luogo dello scatto
export async function preparaFoto(file: Blob) {
  const immagine = await createImageBitmap(file);
  const scala = Math.min(1, LATO / Math.max(immagine.width, immagine.height));
  const tela = document.createElement('canvas');
  tela.width = Math.round(immagine.width * scala);
  tela.height = Math.round(immagine.height * scala);
  tela.getContext('2d')!.drawImage(immagine, 0, 0, tela.width, tela.height);
  return tela.toDataURL('image/jpeg', 0.7);
}

export const leggiFoto = (id: string) => esegui<string>('readonly', (a) => a.get(id));

export const salvaFoto = (foto: Foto) =>
  esegui('readwrite', (a) => Object.entries(foto).forEach(([id, immagine]) => a.put(immagine, id)));

export async function tutteLeFoto(ids: string[]) {
  const foto: Foto = {};
  for (const id of ids) {
    const immagine = await leggiFoto(id);
    if (immagine) foto[id] = immagine;
  }
  return foto;
}

// Toglie le foto rimaste senza spesa. Senza elenco le toglie tutte
export async function pulisciFoto(ids: string[] = []) {
  const salvate = (await esegui('readonly', (a) => a.getAllKeys())) as string[];
  const orfane = salvate.filter((id) => !ids.includes(id));
  if (orfane.length) await esegui('readwrite', (a) => orfane.forEach((id) => a.delete(id)));
}
