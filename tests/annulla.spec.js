const { test, expect, leggi, spesa, spesaSalvata } = require('./helpers');

test('una spesa eliminata per sbaglio torna com’era', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await page.getByRole('button', { name: 'Modifica Pane' }).click();
  await page.getByRole('button', { name: 'Elimina spesa' }).click();
  await page.getByRole('button', { name: 'Elimina', exact: true }).click();
  await expect(page.getByText('Spesa eliminata')).toBeVisible();
  expect(await leggi(page, 'casaapp_spese')).toEqual([]);
  await page.getByRole('button', { name: 'Annulla' }).click();
  await expect(page.getByText('Pane')).toBeVisible();
  expect(await leggi(page, 'casaapp_spese')).toEqual([spesaSalvata]);
});

test('un’attività eliminata torna con la sua spunta', async ({ page, apri }) => {
  const task = { id: 't', titolo: 'Piatti', frequenza: 'mensile', giornoMese: 15, assegnato: 'Anna' };
  await apri({ casaapp_attivita: [task] }, 'calendario');
  await page.getByRole('checkbox', { name: 'Piatti' }).check();
  await page.getByRole('button', { name: /^Piatti/ }).click();
  await page.getByRole('button', { name: 'Elimina attività' }).click();
  await page.getByRole('button', { name: 'Elimina', exact: true }).click();
  await expect(page.getByRole('checkbox', { name: 'Piatti' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Annulla' }).click();
  await expect(page.getByRole('checkbox', { name: 'Piatti' })).toBeChecked();
});

test('un saldo premuto per sbaglio si annulla', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await page.getByRole('button', { name: 'Salda' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Conferma|Salda/ })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Siete in pari!')).toBeVisible();
  await page.getByRole('button', { name: 'Annulla' }).click();
  await expect(page.getByText('Bruno deve 50,00 € a Anna')).toBeVisible();
});
