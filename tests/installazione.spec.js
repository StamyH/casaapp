const { test, expect } = require('./helpers');

test('l’indirizzo resta sotto /casaapp/ e la pagina si può ricaricare', async ({ page, apri }) => {
  await apri();
  await expect(page.getByText('Ciao, Anna!')).toBeVisible();
  await expect(page).toHaveURL(/\/casaapp\/$/);
  await page.reload();
  await expect(page.getByText('Ciao, Anna!')).toBeVisible();
});

test('un link diretto apre la sua pagina', async ({ page, apri }) => {
  await apri({}, 'spese');
  await expect(page.getByText('Filtri e ordinamento')).toBeVisible();
  await expect(page).toHaveURL(/\/casaapp\/spese$/);
});

test('senza rete si apre dopo una sola visita', async ({ page, context, apri }) => {
  await apri();
  await page.evaluate(async () => {
    const { active } = await navigator.serviceWorker.ready;
    if (active.state !== 'activated') await new Promise(fatto => active.addEventListener('statechange', fatto));
  });
  await context.setOffline(true);

  await page.goto('');
  await expect(page.getByText('Ciao, Anna!')).toBeVisible();
  await page.goto('spese');
  await expect(page.getByText('Filtri e ordinamento')).toBeVisible();
});
