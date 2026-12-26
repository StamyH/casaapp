const { AxeBuilder } = require('@axe-core/playwright');
const { test, expect, spesa, persona } = require('./helpers');

const PAGINE = [
  '',
  'spese',
  'attivita',
  'calendario',
  'lista',
  'statistiche',
  'impostazioni',
  'impostazioni/profilo',
  'impostazioni/tema',
  'impostazioni/utenti',
  'impostazioni/categorie',
  'impostazioni/casa',
];
const REGOLE = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const casa = (modalita) => ({
  casaapp_utenti: [{ ...persona('u_a', 'Anna'), modalita }, persona('u_b', 'Bruno')],
  casaapp_spese: [spesa(), spesa({ id: 's2', ricorrente: true, data: '2026-11-05', pagatore: 'Bruno' })],
  casaapp_lista: [
    { id: 'l1', nome: 'Latte', presa: false },
    { id: 'l2', nome: 'Pane', presa: true },
  ],
  casaapp_attivita: [
    { id: '1', titolo: 'Piatti', frequenza: 'giornaliera', assegnato: 'entrambi', priorita: 'alta' },
    {
      id: '2',
      titolo: 'Vetri',
      frequenza: 'mensile',
      giornoMese: 15,
      assegnato: 'Anna',
      priorita: 'media',
      completato: true,
      completatoDa: 'Anna',
    },
    { id: '3', titolo: 'Bolletta', frequenza: 'specifica', dataSpecifica: '2026-12-20', assegnato: 'Bruno' },
  ],
});

// Gli errori in una riga ciascuno, così si capisce subito dove sono
const controlla = async (page) => {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
  const { violations } = await new AxeBuilder({ page }).withTags(REGOLE).analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target} ${n.any[0]?.message ?? ''}`));
};

// Il bersaglio può essere più grande del disegno: conta l'elemento che riceve il tocco
const piccoli = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('button, a, input:not([type=range]), [role=combobox]')]
      .map((e) =>
        e.matches('input, [role=combobox]')
          ? (e.closest('label, .MuiInputBase-root, .MuiCheckbox-root') ?? e)
          : e,
      )
      .filter((e) => e.getClientRects().length && !e.closest('[aria-hidden=true]'))
      .map((e) => ({ e, r: e.getBoundingClientRect() }))
      .filter(({ r }) => Math.round(r.height) < 44 || Math.round(r.width) < 44)
      .map(
        ({ e, r }) =>
          `${e.ariaLabel || e.innerText || e.className} ${Math.round(r.width)}×${Math.round(r.height)}`,
      ),
  );

for (const modalita of ['light', 'dark']) {
  for (const pagina of PAGINE) {
    test(`${pagina || 'home'} (${modalita})`, async ({ page, apri }) => {
      await apri(casa(modalita), pagina);
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.getByRole('progressbar', { name: 'Caricamento' })).toHaveCount(0);
      expect.soft(await controlla(page)).toEqual([]);
      if (modalita === 'light') expect.soft(await piccoli(page)).toEqual([]);
    });
  }
}

test('benvenuto', async ({ page, apri }) => {
  await apri({ casaapp_utente: '' }, 'benvenuto');
  await expect(page.getByRole('main')).toBeVisible();
  expect.soft(await controlla(page)).toEqual([]);
  expect.soft(await piccoli(page)).toEqual([]);
});

for (const [pagina, pulsante] of [
  ['spese', 'Aggiungi spesa'],
  ['spese', 'Modifica Pane'],
  ['spese', 'Salda'],
  ['spese', 'Filtri e ordinamento'],
  ['attivita', 'Aggiungi attività'],
  ['attivita', 'Modifica Piatti'],
  ['', 'Menu di Anna'],
]) {
  test(`pannello "${pulsante}"`, async ({ page, apri }) => {
    await apri(casa('light'), pagina);
    await page.getByRole('button', { name: pulsante }).first().click();
    expect.soft(await controlla(page)).toEqual([]);
    expect.soft(await piccoli(page)).toEqual([]);
  });
}

test('la scheda Bilancio della Home è un link con il suo sfondo', async ({ page, apri }) => {
  await apri(casa('light'));
  // Un link "in linea" perde lo sfondo
  await expect(page.getByRole('link', { name: /Bilancio/ })).toHaveCSS('display', 'block');
  await page.getByRole('link', { name: /Bilancio/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Spese');
  await expect(page.getByRole('link', { name: 'Spese' })).toHaveAttribute('aria-current', 'page');
});
