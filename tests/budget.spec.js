const { test, expect, spesa } = require('./helpers');

test('il budget resta anche tornando indietro senza uscire dal campo', async ({ page, apri }) => {
  await apri({}, 'impostazioni');
  await page.goto('impostazioni/categorie');
  await page.getByLabel('Budget al mese per Spesa').fill('300');
  await page.goBack();
  await page.goto('impostazioni/categorie');
  await expect(page.getByLabel('Budget al mese per Spesa')).toHaveValue('300');
});

test('il budget si imposta e le Statistiche dicono quanto resta o quanto si è superato', async ({
  page,
  apri,
}) => {
  await apri({ casaapp_spese: [spesa()] }, 'impostazioni/categorie');
  await page.goto('statistiche');
  await expect(page.getByText('€100', { exact: true })).toBeVisible();
  await page.goto('impostazioni/categorie');
  const budget = page.getByLabel('Budget al mese per Spesa');
  await budget.fill('150.50');
  await budget.blur();
  await page.goto('statistiche');
  await expect(page.getByText('Restano 50,50 € su 150,50 €')).toBeVisible();

  await page.goto('impostazioni/categorie');
  await expect(budget).toHaveValue('150.5');
  await budget.fill('80');
  await budget.blur();
  await page.goto('statistiche');
  await expect(page.getByText('20,00 € oltre il budget di 80,00 €')).toBeVisible();

  await page.goto('impostazioni/categorie');
  await budget.fill('');
  await budget.blur();
  await page.goto('statistiche');
  await expect(page.getByText('Per categoria')).toBeVisible();
  await expect(page.getByText(/budget|Restano/)).toHaveCount(0);
});
