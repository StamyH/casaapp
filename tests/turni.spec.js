const { test, expect, leggi } = require('./helpers');

test('l’attività a turno passa alla persona dopo il giorno seguente', async ({ page, apri }) => {
  await apri({}, 'attivita');
  await page.getByRole('button', { name: 'Aggiungi attività' }).click();
  await page.getByLabel('Titolo attività').fill('Spazzatura');
  await page.getByRole('button', { name: 'A turno' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Aggiungi attività' }).click();
  await expect(page.getByText('tocca a Anna')).toBeVisible();

  await page.getByRole('checkbox', { name: 'Spazzatura' }).click(); // passa subito tra le completate
  await page.clock.setFixedTime('2026-12-16T10:00:00+01:00');
  await page.reload();
  await expect(page.getByText('tocca a Bruno')).toBeVisible();

  // Aprire e salvare non fissa il turno su chi tocca oggi
  await page.getByRole('button', { name: 'Modifica Spazzatura' }).click();
  await expect(page.getByRole('button', { name: 'A turno' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Salva modifiche' }).click();
  expect((await leggi(page, 'casaapp_attivita'))[0]).toMatchObject({ aTurno: true, assegnatoId: null });
});
