const { readFile } = require('node:fs/promises');
const { test, expect, leggi, spesa, spesaSalvata } = require('./helpers');

test('il backup esportato si importa e riporta i dati', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'impostazioni');
  const scaricato = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Esporta' }).click();
  const file = await readFile(await (await scaricato).path());

  await page.evaluate(() => localStorage.setItem('casaapp_spese', '[]'));
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: file });
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Ripristina' }).click()]);
  await expect(page.getByText('👤 Anna')).toBeVisible();
  expect(await leggi(page, 'casaapp_spese')).toEqual([spesaSalvata]);
});

test('un file sbagliato mostra un errore', async ({ page, apri }) => {
  await apri({}, 'impostazioni');
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText('File non valido o corrotto.')).toBeVisible();
});
