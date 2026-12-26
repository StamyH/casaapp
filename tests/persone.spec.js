const { test, expect, leggi, spesa, spesaSalvata } = require('./helpers');

const DOPPIO = 'Esiste già un utente con questo nome';
const nomi = async (page) => (await leggi(page, 'casaapp_utenti')).map((u) => u.nome);
const apriMenu = (page) => page.locator('header button').last().click();

test('chi ha conti aperti non si può eliminare', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'impostazioni/utenti');
  await page.getByRole('button', { name: 'Elimina Bruno' }).click();
  await expect(page.getByText('Prima salda i conti con questa persona.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Elimina', exact: true })).toBeDisabled();
});

test('dal menu laterale vale la stessa regola', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] });
  await apriMenu(page);
  await page.getByRole('button', { name: 'Elimina Bruno' }).click();
  await expect(page.getByText('Prima salda i conti con questa persona.')).toBeVisible();
});

test('chi è in pari si può eliminare', async ({ page, apri }) => {
  await apri({}, 'impostazioni/utenti');
  await page.getByRole('button', { name: 'Elimina Bruno' }).click();
  await page.getByRole('button', { name: 'Elimina', exact: true }).click();
  await expect(page.getByText('Bruno', { exact: true })).toHaveCount(0);
  expect((await leggi(page, 'casaapp_utenti'))[1]).toMatchObject({ nome: 'Bruno', eliminato: true });
});

test('dal Profilo non si prende il nome di un altro', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'impostazioni/profilo');
  await page.getByRole('textbox').fill('bruno');
  await page.getByRole('button', { name: 'Salva nome' }).click();
  await expect(page.getByText(DOPPIO)).toBeVisible();
  expect(await nomi(page)).toEqual(['Anna', 'Bruno']);
  expect(await leggi(page, 'casaapp_spese')).toEqual([spesaSalvata]);
});

test('dal menu laterale non si prende il nome di un altro', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] });
  await apriMenu(page);
  await page.getByRole('button', { name: 'Modifica nome di Anna' }).click();
  await page.getByLabel('Nome', { exact: true }).fill('Bruno');
  await page.getByRole('button', { name: 'Salva' }).last().click();
  await expect(page.getByText(DOPPIO)).toBeVisible();
  expect(await leggi(page, 'casaapp_spese')).toEqual([spesaSalvata]);
});

test('il nome nuovo si vede anche nelle spese passate', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'impostazioni/profilo');
  await page.getByRole('textbox').fill('Annalisa');
  await page.getByRole('button', { name: 'Salva nome' }).click();
  await expect.poll(() => nomi(page)).toEqual(['Annalisa', 'Bruno']);
  await page.goto('spese');
  await expect(page.getByText('Bruno deve 50,00 € a Annalisa')).toBeVisible();
  await expect(page.getByText('Pagato da Annalisa').last()).toBeVisible();
});

test('da Benvenuto un nome già usato si segnala', async ({ page, apri }) => {
  await apri({}, 'benvenuto');
  await page.getByText('Nuovo utente').click();
  await page.getByLabel('Nome').fill('Anna');
  await page.getByRole('button', { name: 'Crea' }).click();
  await expect(page.getByText(DOPPIO)).toBeVisible();
});

test('il primo avvio è vuoto e si entra creando una persona', async ({ page }) => {
  const errori = [];
  page.on('pageerror', (e) => errori.push(e.message));
  await page.goto('spese');
  await expect(page.getByText('Chi sei?')).toBeVisible();
  await page.getByText('Nuovo utente').click();
  await page.getByLabel('Nome').fill('Carla');
  await page.getByRole('button', { name: 'Crea' }).click();
  await expect(page.getByText('Ciao, Carla!')).toBeVisible();
  expect(await nomi(page)).toEqual(['Carla']);
  expect(await leggi(page, 'casaapp_spese')).toEqual([]);
  expect(await leggi(page, 'casaapp_attivita')).toEqual([]);
  expect(errori).toEqual([]);
});
