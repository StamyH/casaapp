const { test, expect, leggi } = require('./helpers');

const voce = (page, nome) => page.getByRole('checkbox', { name: nome });

test('si aggiunge, si spunta, si toglie e si annulla', async ({ page, apri }) => {
  await apri();
  await page.getByRole('link', { name: /Lista della spesa/ }).click();
  await expect(page.getByText('La lista è vuota')).toBeVisible();

  const campo = page.getByLabel('Cosa manca?');
  for (const nome of ['Latte', 'Pane', 'latte', '   ']) {
    await campo.fill(nome);
    await campo.press('Enter');
  }
  await expect(page.getByRole('checkbox')).toHaveCount(2);

  await voce(page, 'Pane').check();
  await expect(page.getByRole('heading', { name: 'Prese' })).toBeVisible();
  await page.getByRole('button', { name: 'Togli le prese' }).click();
  await expect(voce(page, 'Pane')).toHaveCount(0);
  await page.getByRole('button', { name: 'Annulla' }).click();
  await expect(voce(page, 'Pane')).toBeChecked();

  await page.reload();
  expect((await leggi(page, 'casaapp_lista')).map((v) => [v.nome, v.presa])).toEqual([
    ['latte', false],
    ['Pane', true],
  ]);
  await page.getByRole('button', { name: 'Indietro' }).click();
  await expect(page.getByText('1 da prendere')).toBeVisible();
});

test('Annulla funziona anche dopo aver cambiato pagina', async ({ page, apri }) => {
  await apri({ casaapp_lista: [{ id: 'l', nome: 'Pane', presa: true }] }, 'lista');
  await page.getByRole('button', { name: 'Togli le prese' }).click();
  await page.getByRole('link', { name: 'Home' }).click();
  await expect(page.getByRole('link', { name: /Lista della spesa/ })).toBeVisible();
  await page.getByRole('button', { name: 'Annulla' }).click();
  await expect.poll(async () => (await leggi(page, 'casaapp_lista')).length).toBe(1);
});
