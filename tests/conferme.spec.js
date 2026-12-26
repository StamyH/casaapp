const { test, expect, leggi, spesa } = require('./helpers');

test('togliere una categoria chiede dove spostare le sue spese', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'impostazioni/categorie');
  await page.getByRole('button', { name: 'Rimuovi Spesa' }).click();
  const finestra = page.getByRole('dialog', { name: 'Elimina categoria' });
  await finestra.getByRole('combobox').click();
  await page.getByRole('option', { name: 'Affitto' }).click();
  await finestra.getByRole('button', { name: 'Elimina' }).click();
  await expect(page.getByText('🛒 Spesa')).toHaveCount(0);
  expect((await leggi(page, 'casaapp_spese'))[0].categoria).toBe('affitto');
});

test('una spesa senza data non si salva', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await page.getByRole('button', { name: 'Modifica Pane' }).click();
  await page.getByLabel('Data').fill('');
  await page.getByRole('button', { name: 'Salva modifiche' }).click();
  await expect(page.getByText('Inserisci la data')).toBeVisible();
});

test('chiudere con modifiche non salvate chiede conferma, e poi riparte pulito', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  const descrizione = page.getByLabel('Descrizione');
  await page.getByRole('button', { name: 'Modifica Pane' }).click();
  await descrizione.fill('Altro');
  await page.getByRole('button', { name: 'Chiudi' }).click();
  await page.getByRole('button', { name: 'Continua' }).click();
  await expect(descrizione).toHaveValue('Altro');
  await page.getByRole('button', { name: 'Chiudi' }).click();
  await page.getByRole('button', { name: 'Esci senza salvare' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Modifica Pane' }).click();
  await expect(descrizione).toHaveValue('Pane');
});

test('con più filtri accesi il numero è giusto', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await page.getByRole('button', { name: 'Filtri e ordinamento' }).click();
  await page.getByLabel('Ricerca').fill('pa');
  await page.getByLabel('Pagatore').click();
  await page.getByRole('option', { name: 'Anna' }).click();
  await page.getByRole('button', { name: 'Applica', exact: true }).click();
  await expect(page.getByText('2 attivi', { exact: true })).toBeVisible();
  await expect(page.getByText('Pane')).toBeVisible();
});
