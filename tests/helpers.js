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

const leggi = (page, chiave) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), chiave);

module.exports = { test, expect, leggi, spesa };
