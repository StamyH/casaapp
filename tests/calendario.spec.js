const { test, expect, leggi } = require('./helpers');

const attivita = (titolo, campi) => ({
  id: titolo,
  titolo,
  frequenza: 'giornaliera',
  giornoSettimana: null,
  giornoMese: null,
  dataSpecifica: null,
  assegnato: 'Anna',
  completato: false,
  ...campi,
});
const giorno = (page, n) => page.getByText(String(n), { exact: true }).first();

test('spuntare oggi non spunta gli altri giorni', async ({ page, apri }) => {
  await apri({ casaapp_attivita: [attivita('Piatti')] }, 'calendario');
  const casella = page.getByRole('checkbox', { name: 'Piatti' });
  await casella.click();
  await expect(casella).toBeChecked();
  for (const n of [14, 16]) {
    await giorno(page, n).click();
    await expect(casella).not.toBeChecked();
    await expect(casella).toBeDisabled();
  }
  expect((await leggi(page, 'casaapp_storico_attivita')).map((s) => s.data)).toEqual(['2026-12-15']);
});

test('un’attività a data specifica si può spuntare in anticipo', async ({ page, apri }) => {
  await apri(
    { casaapp_attivita: [attivita('Caldaia', { frequenza: 'specifica', dataSpecifica: '2026-12-20' })] },
    'calendario',
  );
  await giorno(page, 20).click();
  await page.getByRole('checkbox', { name: 'Caldaia' }).click();
  await expect(page.getByRole('checkbox', { name: 'Caldaia' })).toBeChecked();
});

test('in Home non compaiono le attività finite, e il 31 slitta nei mesi corti', async ({ page, apri }) => {
  await apri({
    casaapp_attivita: [
      attivita('Finita', { dataFine: '2026-12-01' }),
      attivita('Finita settimanale', {
        frequenza: 'settimanale',
        giornoSettimana: 5,
        dataFine: '2026-12-16',
      }),
      attivita('Piatti'),
      attivita('Affitto', { frequenza: 'mensile', giornoMese: 31 }),
    ],
  });
  await expect(page.getByText('Piatti')).toBeVisible();
  await expect(page.getByText('Affitto')).toBeVisible();
  await expect(page.getByText('31 dic')).toBeVisible();
  await expect(page.getByText(/^Finita/)).toHaveCount(0);
});
