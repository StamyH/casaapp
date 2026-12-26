const { test, expect, leggi, spesa } = require('./helpers');

test('il pannello di una spesa ha gli angoli tondi e lascia vedere la pagina', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  await page.getByRole('button', { name: 'Modifica Pane' }).click();
  await expect(page.getByText('✏️ Modifica spesa')).toBeVisible();
  const pannello = page.getByRole('dialog');
  await expect(pannello).toHaveCSS('border-radius', '24px 24px 0px 0px');
  await expect
    .poll(async () => (await pannello.boundingBox()).height)
    .toBeLessThanOrEqual(0.92 * page.viewportSize().height + 1);
  // Sugli schermi bassi ci si arriva scorrendo il pannello
  await page.getByRole('button', { name: 'Salva modifiche' }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: 'Salva modifiche' })).toBeInViewport();
});

test('un’emoji composta non viene tagliata', async ({ page, apri }) => {
  await apri({}, 'impostazioni/categorie');
  await page.getByLabel('Emoji').pressSequentially('👨‍👩‍👧');
  await expect(page.getByLabel('Emoji')).toHaveValue('👨‍👩‍👧');
  await page.getByRole('textbox', { name: 'Nuova categoria' }).fill('famiglia');
  await page.getByRole('textbox', { name: 'Nuova categoria' }).press('Enter');
  await expect
    .poll(async () => (await leggi(page, 'casaapp_impostazioni')).categorie.at(-1))
    .toEqual({ nome: 'famiglia', icona: '👨‍👩‍👧' });
});

test('gli stili dei testi arrivano al browser', async ({ page, apri }) => {
  await apri();
  await expect(page.getByText('Ciao, Anna!')).toHaveCSS('font-weight', '800');
});
