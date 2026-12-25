const { test: base, expect } = require('@playwright/test');

const persona = (id, nome) => ({
  id, nome, coloreAvatar: '#5C6BC0', coloreApp: '#5C6BC0', coloreSecondario: '#26A69A', modalita: 'light',
});

const DATI = {
  casaapp_utenti: [persona('u_a', 'Anna'), persona('u_b', 'Bruno')],
  casaapp_utente: 'u_a',
  casaapp_spese: [],
  casaapp_attivita: [],
  casaapp_storico_attivita: [],
};

// Apre l'app come Anna, con i dati indicati. Una ricarica non li riscrive.
const test = base.extend({
  apri: async ({ page }, use) => {
    await use(async (dati = {}, percorso = '') => {
      await page.addInitScript(valori => {
        if (localStorage.getItem('prova')) return;
        localStorage.setItem('prova', '1');
        Object.entries(valori).forEach(([k, v]) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)));
      }, { ...DATI, ...dati });
      await page.goto(percorso);
    });
  },
});

const leggi = (page, chiave) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), chiave);

module.exports = { test, expect, leggi };
