const { test: base, expect } = require('@playwright/test');

const persona = (id, nome) => ({
  id,
  nome,
  coloreAvatar: '#5C6BC0',
  coloreApp: '#5C6BC0',
  coloreSecondario: '#26A69A',
  modalita: 'light',
});

const DATI = {
  casaapp_utenti: [persona('u_a', 'Anna'), persona('u_b', 'Bruno')],
  casaapp_utente: 'u_a',
  casaapp_spese: [],
  casaapp_attivita: [],
  casaapp_storico_attivita: [],
};

// Apre l'app come Anna, il 15/12/2026, con i dati indicati. Una ricarica non li riscrive.
const test = base.extend({
  // Ogni prova fallisce anche se la pagina dà un errore che non si vede. Chi lo provoca apposta
  // ha il tag @errori
  senzaErrori: [
    async ({ page }, pronto, { tags }) => {
      const errori = [];
      page.on('pageerror', (e) => errori.push(e.message));
      page.on('console', (m) => {
        // Su GitHub Pages i link diretti rispondono 404 e aprono l'app da 404.html: è normale
        const linkDiretto = m.text().includes('404') && !/\.\w+$/.test(m.location().url);
        if (m.type() === 'error' && !linkDiretto) errori.push(`${m.text()} ${m.location().url}`);
      });
      await pronto();
      if (!tags.includes('@errori')) expect(errori).toEqual([]);
    },
    { auto: true },
  ],
  apri: async ({ page }, pronto) => {
    await pronto(async (dati = {}, percorso = '') => {
      await page.clock.setFixedTime('2026-12-15T10:00:00+01:00');
      await page.addInitScript(
        (valori) => {
          if (localStorage.getItem('prova')) return;
          localStorage.setItem('prova', '1');
          Object.entries(valori).forEach(([k, v]) =>
            localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)),
          );
        },
        { ...DATI, ...dati },
      );
      await page.goto(percorso);
    });
  },
});

// Nel formato 1: ogni prova passa così anche dalla conversione
const spesa = (campi = {}) => ({
  id: 's1',
  descrizione: 'Pane',
  importo: 100,
  categoria: 'spesa',
  pagatore: 'Anna',
  altroUtente: 'Bruno',
  partecipanti: ['Anna', 'Bruno'],
  divisione: 'metà',
  percentuale: 50,
  data: '2026-12-05',
  ricorrente: false,
  ...campi,
});

// Com'è salvata dopo la conversione
const spesaSalvata = {
  id: 's1',
  descrizione: 'Pane',
  centesimi: 10000,
  categoria: 'spesa',
  pagatoreId: 'u_a',
  partecipantiId: ['u_a', 'u_b'],
  divisione: 'metà',
  percentuale: 50,
  data: '2026-12-05',
  ricorrente: false,
};

// Dati già nel formato 2 ma rovinati, per arrivare alla schermata di errore
const ROVINATI = { casaapp_versione: '2', casaapp_spese: [{ ...spesaSalvata, partecipantiId: 5 }] };

const leggi = (page, chiave) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), chiave);

module.exports = { persona, test, expect, leggi, spesa, spesaSalvata, ROVINATI };
