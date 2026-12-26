const { test, expect, spesa } = require('./helpers');

const SALDO = spesa({
  id: 's2',
  descrizione: 'Saldo debito',
  importo: 50,
  categoria: 'saldo',
  tipo: 'saldo',
  pagatore: 'Bruno',
  altroUtente: 'Anna',
  partecipanti: ['Bruno', 'Anna'],
  divisione: 'tutto_altro',
  percentuale: 100,
  data: '2026-12-02',
});

test('saldare un debito del mese scorso riporta la Home in pari', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa({ data: '2026-11-10' }), SALDO] });
  await expect(page.getByText('Siete in pari! 🎉')).toBeVisible();
  await expect(page.getByText('0,00 €')).toBeVisible();
  await expect(page.getByText('0 spese')).toBeVisible();
});

test('un debito del mese scorso si vede ancora in Home', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa({ data: '2026-11-10' })] });
  await expect(page.getByText('Bruno deve 50,00 € a Anna')).toBeVisible();
});

test('il saldo non cambia il bilancio del mese nelle Statistiche', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa({ data: '2026-11-10' }), SALDO] }, 'statistiche');
  await expect(page.getByText(/dicembre 2026/i).first()).toBeVisible();
  await expect(page.getByText('Nessuna spesa questo mese.')).toBeVisible();
});

test('le Statistiche non chiamano debito una quota già saldata', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa({ data: '2026-12-01' }), SALDO] }, 'statistiche');
  await expect(page.getByText('Quota di Bruno per Anna')).toBeVisible();
  await expect(page.getByText('Senza contare i saldi già fatti.')).toBeVisible();
  await expect(page.getByText(/deve/)).toHaveCount(0);
});
