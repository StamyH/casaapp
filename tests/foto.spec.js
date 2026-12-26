const { readFile } = require('node:fs/promises');
const { test, expect, spesa, leggi, ROVINATI } = require('./helpers');

// Un JPEG vero con dentro, nei dati nascosti, il luogo dello scatto
const scontrino = async (page) => {
  const base64 = await page.evaluate(() => {
    const tela = document.createElement('canvas');
    tela.width = 3000;
    tela.height = 1500;
    tela.getContext('2d').fillRect(0, 0, 1500, 1500);
    return tela.toDataURL('image/jpeg').split(',')[1];
  });
  const jpeg = Buffer.from(base64, 'base64');
  const nascosto = Buffer.from('Exif\0\0GPS 45.4642,9.1900');
  const segmento = Buffer.from([0xff, 0xe1, 0, nascosto.length + 2]);
  return Buffer.concat([jpeg.subarray(0, 2), segmento, nascosto, jpeg.subarray(2)]);
};

const foto = (page) =>
  page.evaluate(
    () =>
      new Promise((ok) => {
        const r = indexedDB.open('casaapp', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('foto');
        r.onsuccess = () => {
          const tutte = r.result.transaction('foto').objectStore('foto').getAll();
          tutte.onsuccess = () => {
            r.result.close();
            ok(tutte.result);
          };
        };
      }),
  );

const allega = async (page) => {
  await page.getByRole('button', { name: 'Modifica Pane' }).click();
  await page
    .locator('input[accept="image/*"]')
    .setInputFiles({ name: 'IMG_1.jpg', mimeType: 'image/jpeg', buffer: await scontrino(page) });
  await expect(page.getByRole('img', { name: 'Scontrino' })).toBeVisible();
  await page.getByRole('button', { name: 'Salva modifiche' }).click();
  await expect(page.getByRole('img', { name: 'Con foto' })).toBeVisible();
  await expect.poll(async () => (await foto(page)).length).toBe(1);
};

test('la foto si salva più piccola e senza il luogo dello scatto', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await allega(page);
  const [salvata] = await foto(page);
  expect(Buffer.from(salvata.split(',')[1], 'base64').toString('latin1')).not.toContain('GPS');
  const misure = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return [img.width, img.height];
  }, salvata);
  expect(misure).toEqual([1200, 600]);

  await page.reload();
  await page.getByRole('button', { name: 'Modifica Pane' }).click();
  await page.getByRole('button', { name: 'Scontrino' }).click();
  await expect(page.getByRole('dialog', { name: 'Foto dello scontrino' })).toBeVisible();
});

test('la foto sopravvive ad Annulla e sparisce davvero al riavvio dopo l’eliminazione', async ({
  page,
  apri,
}) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await allega(page);
  const elimina = async () => {
    await page.getByRole('button', { name: 'Modifica Pane' }).click();
    await page.getByRole('button', { name: 'Elimina spesa' }).click();
    await page.getByRole('button', { name: 'Elimina', exact: true }).click();
  };
  await elimina();
  await page.getByRole('button', { name: 'Annulla' }).click();
  await page.reload();
  await expect(page.getByRole('img', { name: 'Con foto' })).toBeVisible();
  expect(await foto(page)).toHaveLength(1);

  await elimina();
  await expect.poll(() => leggi(page, 'casaapp_spese')).toEqual([]);
  await page.reload();
  await expect.poll(() => foto(page)).toEqual([]);
});

test('il backup contiene le foto e le riporta', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await allega(page);
  const prima = await foto(page);
  await page.goto('impostazioni');
  const scaricato = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Esporta' }).click();
  const buffer = await readFile(await (await scaricato).path());

  await page.evaluate(() => localStorage.setItem('casaapp_spese', '[]'));
  await page.reload();
  await expect.poll(() => foto(page)).toEqual([]);
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer });
  const ricaricata = page.waitForEvent('load');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Ripristina|Conferma/ })
    .click();
  await ricaricata;
  expect(await foto(page)).toEqual(prima);
});

test('un file che non è un’immagine non rompe niente', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await page.getByRole('button', { name: 'Modifica Pane' }).click();
  await page
    .locator('input[accept="image/*"]')
    .setInputFiles({ name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('ciao') });
  await expect(page.getByText('Questa immagine non si apre')).toBeVisible();
});

test('solo Reimposta cancella le foto, non Riprova', { tag: '@errori' }, async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await allega(page);
  await page.evaluate(
    (dati) => localStorage.setItem('casaapp_spese', JSON.stringify(dati)),
    [{ ...ROVINATI.casaapp_spese[0], foto: true }],
  );
  await page.reload();
  await page.getByRole('button', { name: 'Riprova' }).click();
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
  await page.goto('spese');
  expect(await foto(page)).toHaveLength(1);
  await page.getByRole('button', { name: 'Reimposta dati app' }).click();
  await expect(page.getByText('Chi sei?')).toBeVisible();
  expect(await foto(page)).toEqual([]);
});

test('una foto lenta blocca Salva, e se si chiude non finisce nella spesa dopo', async ({ page, apri }) => {
  await page.addInitScript(() => {
    const vera = window.createImageBitmap;
    window.createImageBitmap = async (f) => {
      await new Promise((ok) => {
        window.sblocca = ok;
      });
      return vera(f);
    };
  });
  await apri({}, 'spese');
  await page.getByRole('button', { name: 'Aggiungi spesa' }).click();
  const pannello = page.getByRole('dialog', { name: 'Spesa' });
  await page
    .locator('input[accept="image/*"]')
    .setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: await scontrino(page) });
  await expect(pannello.getByRole('button', { name: 'Aggiungi spesa' })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(pannello).toHaveCount(0);
  await page.getByRole('button', { name: 'Aggiungi spesa' }).click();
  await page.evaluate(() => window.sblocca());
  await page.waitForTimeout(500);
  await expect(page.getByRole('img', { name: 'Scontrino' })).toHaveCount(0);
  await expect(pannello.getByRole('button', { name: 'Aggiungi spesa' })).toBeEnabled();
});
