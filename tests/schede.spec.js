const { test, expect, leggi, spesa } = require('./helpers');

test('con due schede aperte nessuna cancella ciò che scrive l’altra', async ({ page, apri, context }) => {
  await apri({ casaapp_spese: [spesa()] }, 'lista');
  const seconda = await context.newPage();
  await seconda.goto('lista');
  await expect(seconda.getByText('La lista è vuota')).toBeVisible();
  for (const [scheda, nome] of [
    [page, 'Latte'],
    [seconda, 'Pane'],
    [page, 'Uova'],
  ]) {
    await scheda.getByLabel('Cosa manca?').fill(nome);
    await scheda.getByLabel('Cosa manca?').press('Enter');
    for (const altra of [page, seconda])
      await expect(altra.getByRole('checkbox', { name: nome })).toBeVisible();
  }
  expect((await leggi(page, 'casaapp_lista')).map((v) => v.nome)).toEqual(['Latte', 'Pane', 'Uova']);
});

test('una scheda ancora alla versione vecchia non blocca l’app', async ({ page, apri, context }) => {
  await apri({}, 'spese');
  await expect(page.getByText('Nessuna spesa registrata')).toBeVisible();
  const vecchia = await context.newPage();
  await vecchia.goto('robots.txt'); // stesso sito, senza l'app nuova
  await vecchia.evaluate((s) => localStorage.setItem('casaapp_spese', JSON.stringify([s])), spesa());
  await expect(page.getByText('Bruno deve 50,00 € a Anna')).toBeVisible();
  expect((await leggi(page, 'casaapp_spese'))[0].centesimi).toBe(10000);
});
