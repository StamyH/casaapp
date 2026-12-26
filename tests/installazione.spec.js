const { test, expect, ROVINATI } = require('./helpers');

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

test('il service worker si installa', async ({ page, apri }) => {
  await apri();
  const indirizzo = await page.evaluate(async () => (await navigator.serviceWorker.ready).active.scriptURL);
  expect(indirizzo).toMatch(/\/casaapp\/service-worker\.js$/);
});

test('senza rete si apre dopo una sola visita', async ({ page, context, apri, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright prova l’uso senza rete solo in Chromium');
  await apri();
  await page.evaluate(async () => {
    const { active } = await navigator.serviceWorker.ready;
    if (active.state !== 'activated')
      await new Promise((fatto) => active.addEventListener('statechange', fatto));
  });
  await context.setOffline(true);

  await page.goto('');
  await expect(page.getByText('Ciao, Anna!')).toBeVisible();
  await page.goto('spese');
  await expect(page.getByText('Filtri e ordinamento')).toBeVisible();
});

test('dalla schermata di errore si torna dentro l’app', { tag: '@errori' }, async ({ page, apri }) => {
  await apri(ROVINATI);
  await page.getByRole('button', { name: 'Riprova' }).click();
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
  await page.waitForLoadState();
  expect(new URL(page.url()).pathname).toBe('/casaapp/');
});
