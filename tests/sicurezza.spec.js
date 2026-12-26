const { readFile } = require('node:fs/promises');
const { test, expect, spesa, ROVINATI } = require('./helpers');

const PAGINE = ['', 'spese', 'attivita', 'calendario', 'statistiche', 'impostazioni', 'impostazioni/profilo'];
const CATTIVO = '<img src=x onerror="window.violata=1">';

test('i dati non lasciano il telefono: nessuna richiesta ad altri siti', async ({ page, apri }) => {
  const esterne = [];
  const errori = [];
  page.on(
    'request',
    (r) =>
      new URL(r.url()).host !== 'localhost:4801' && !r.url().startsWith('data:') && esterne.push(r.url()),
  );
  // Cambiare pagina in fretta interrompe il service worker: lo prova installazione.spec.js
  page.on(
    'console',
    (m) => m.type() === 'error' && !m.text().includes('service worker') && errori.push(m.text()),
  );
  await apri({ casaapp_spese: [spesa()] });
  for (const pagina of PAGINE) {
    await page.goto(pagina);
    await expect(page.getByRole('banner')).toBeVisible();
  }
  expect(esterne).toEqual([]);
  // GitHub Pages risponde 404 ai link diretti e poi apre la pagina
  expect(errori.filter((e) => !e.includes('404'))).toEqual([]);
});

test('testi con HTML restano testo, e i colori non caricano immagini esterne', async ({ page, apri }) => {
  const esterne = [];
  page.on('request', (r) => r.url().includes('esempio.invalid') && esterne.push(r));
  const utente = {
    id: 'u_a',
    nome: CATTIVO,
    coloreAvatar: 'red; background: url(https://esempio.invalid/x)',
  };
  await apri({
    casaapp_utenti: [utente, { id: 'u_b', nome: 'Bruno' }],
    casaapp_spese: [spesa({ descrizione: CATTIVO, pagatore: CATTIVO, partecipanti: [CATTIVO, 'Bruno'] })],
  });
  for (const pagina of PAGINE) {
    await page.goto(pagina);
    await expect(page.getByRole('banner')).toBeVisible();
    expect(await page.evaluate(() => window.violata)).toBeUndefined();
  }
  await page.goto('spese');
  await expect(page.getByText(CATTIVO).first()).toBeVisible();
  // Il browser le segnala, ma la politica dei contenuti le ferma prima che partano
  expect(esterne.map((r) => r.failure()?.errorText).filter((e) => e !== 'csp')).toEqual([]);
});

test('uno script aggiunto alla pagina non parte', { tag: '@errori' }, async ({ page, apri }) => {
  await apri();
  await page.evaluate(() => {
    const s = document.createElement('script');
    s.textContent = 'window.violata = 1';
    document.body.append(s);
  });
  expect(await page.evaluate(() => window.violata)).toBeUndefined();
});

test('le credenziali della sincronizzazione non finiscono nel backup', async ({ page, apri }) => {
  await apri(
    { casaapp_backend_config: { tipo: 'locale', raspberryPi: { token: 'segreto-123' } } },
    'impostazioni',
  );
  const scaricato = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Esporta' }).click();
  const file = await readFile(await (await scaricato).path(), 'utf8');
  expect(file).toContain('casaapp_utenti');
  expect(file).not.toContain('segreto-123');
});

test('Reimposta cancella tutti i dati dell’app', { tag: '@errori' }, async ({ page, apri }) => {
  await apri(ROVINATI);
  await page.getByRole('button', { name: 'Reimposta dati app' }).click();
  await expect(page.getByText('Chi sei?')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('casaapp_spese'))).toBe('[]');
});

test('nel CSV un testo non diventa una formula e le virgolette reggono', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa({ descrizione: '=SOMMA("A1")' })] }, 'spese');
  await page.getByText('Filtri e ordinamento').click();
  await page.getByRole('button', { name: 'Esporta CSV' }).click();
  const scaricato = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Esporta', exact: true }).click();
  const csv = await readFile(await (await scaricato).path(), 'utf8');
  expect(csv).toContain(`"'=SOMMA(""A1"")"`);
  expect(csv).toContain('100,00');
});
