const { test, expect, spesa, leggi } = require('./helpers');

const CSV = `Data;Descrizione;Importo;Categoria;Pagatore
05/12/2026;Pane;100,00;spesa;Anna
07/12/2026;Cena;20,00;spesa;Dario
06/12/2026;=Luce;1.234,50;bolletta;Bruno
boh;Totale;;;`;

test('un CSV si importa dopo un riepilogo, senza doppioni, e si annulla', async ({ page, apri }) => {
  await apri({ casaapp_spese: [spesa()] }, 'spese');
  const importa = async (testo) => {
    const scelta = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Importa CSV' }).click();
    await (await scelta).setFiles({ name: 'x.csv', mimeType: 'text/csv', buffer: Buffer.from(testo) });
  };
  await page.getByRole('button', { name: 'Filtri e ordinamento' }).click();
  await importa('non è un csv');
  await expect(page.getByText('Servono almeno le colonne Data, Descrizione e Importo.')).toBeVisible();

  await importa(CSV);
  const riepilogo = page.getByRole('dialog', { name: 'Importa CSV' });
  await expect(riepilogo).toContainText('Spese nuove: 1');
  await expect(riepilogo).toContainText('Già presenti, saltate: 1');
  await expect(riepilogo).toContainText('Righe senza data o importo, saltate: 1');
  await expect(riepilogo).toContainText('Saltate le spese con chi non è in casa: Dario');
  await riepilogo.getByRole('button', { name: 'Importa' }).click();
  await expect(riepilogo).toHaveCount(0);
  await expect(page.getByText('=Luce')).toBeVisible();
  expect((await leggi(page, 'casaapp_spese'))[1]).toMatchObject({ centesimi: 123450, pagatoreId: 'u_b' });

  await page.getByRole('button', { name: 'Annulla' }).click();
  await expect(page.getByText('=Luce')).toHaveCount(0);
});
