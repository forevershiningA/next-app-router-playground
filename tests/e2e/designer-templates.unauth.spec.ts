import { expect, test, type Page } from '@playwright/test';

test('shows three YAG steel plaque renders and applies the dedication template', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/yag-lasered-stainless-steel-plaque/select-template');

  const gallery = page.getByRole('main');
  await expect(gallery.getByRole('button')).toHaveText([
    /Blank/,
    /Memorial Plaque/,
    /Dedication Plaque/,
    /Companion Plaque/,
    /Dove & Floral/,
  ]);
  const previews = gallery.locator('img[src*="yag-plaque-"]');
  await expect(previews).toHaveCount(5);
  for (const preview of await previews.all()) {
    await preview.scrollIntoViewIfNeeded();
    await expect.poll(() => preview.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }

  await gallery.getByRole('button', { name: 'Dedication Plaque', exact: true }).click();
  await expect(page).toHaveURL(/\/yag-lasered-stainless-steel-plaque\/design-menu$/);
  await expect(page.getByRole('button', { name: /Add Photo/ })).toHaveCount(0);
});

async function openSection(page: Page, name: string) {
  const section = page.getByRole('button', {
    name: new RegExp(`^\\d+ ${name}$`),
  });
  if ((await section.getAttribute('aria-expanded')) === 'false')
    await section.click();
}

test('applies a template, opens its photo slot and starts a blank design', async ({
  page,
}) => {
  await page.goto('/traditional-engraved-headstone/design-menu');
  await openSection(page, 'Setup');
  await page
    .getByRole('link', { name: 'Select Template', exact: true })
    .click();

  const templates = page.getByRole('main');
  await expect(page).toHaveURL(/\/select-template$/, { timeout: 15_000 });
  await expect(
    page.getByRole('heading', { name: 'Select Template' }),
  ).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(templates.getByRole('button').first()).toHaveAccessibleName('Blank');
  const previews = templates.locator('img');
  await expect(previews).toHaveCount(6);
  await expect
    .poll(() =>
      previews.evaluateAll(
        (images) =>
          images.filter(
            (image) =>
              image instanceof HTMLImageElement &&
              image.complete &&
              image.naturalWidth > 0,
          ).length,
      ),
    )
    .toBe(6);
  await templates
    .getByRole('button', { name: 'Two People', exact: true })
    .click();
  await expect(page).toHaveURL(/\/design-menu$/);

  await page.getByRole('button', { name: 'Add Photo 2', exact: true }).click();
  await expect(page.getByTestId('designer-images-panel')).toBeVisible();
  await expect(page.getByLabel('Photo placement')).toHaveValue('1');

  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page).toHaveURL(/\/design-menu$/);
  await openSection(page, 'Design');
  await page
    .getByRole('button', { name: 'Add Your Inscriptions', exact: true })
    .click();
  const inscriptions = page.getByTestId('designer-inscriptions-panel');
  await inscriptions
    .getByRole('button', {
      name: 'Edit inscription 1: Alex Morgan',
      exact: true,
    })
    .click();
  await inscriptions
    .getByRole('textbox', { name: 'Inscription text' })
    .fill('Taylor Morgan');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page).toHaveURL(/\/design-menu$/);

  await openSection(page, 'Setup');
  await page
    .getByRole('link', { name: 'Select Template', exact: true })
    .click();
  await templates
    .getByRole('button', { name: 'Family Memorial', exact: true })
    .click();
  await expect(page).toHaveURL(/\/design-menu$/);
  await openSection(page, 'Design');
  await page
    .getByRole('button', { name: 'Add Your Inscriptions', exact: true })
    .click();
  await expect(
    inscriptions.getByRole('button', {
      name: /Edit inscription .*Taylor Morgan/,
    }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page).toHaveURL(/\/design-menu$/);

  await openSection(page, 'Setup');
  await page.getByRole('button', { name: 'New Design', exact: true }).click();
  await page
    .getByRole('main')
    .getByRole('button', { name: 'Blank', exact: true })
    .click();

  await expect(page.getByRole('button', { name: /Add Photo/ })).toHaveCount(0);
});

for (const [product, previewName] of [
  ['laser-etched-black-granite-headstone', /laser-(?!mini-|monument-)/],
  ['laser-etched-black-granite-mini-headstone', /laser-mini-/],
  ['laser-etched-black-granite-full-monument', /laser-monument-/],
  ['traditional-engraved-full-monument', /traditional-monument-/],
  ['stainless-steel-light-transmitting-headstone', /light-transmitting-/],
  ['stainless-steel-light-reflective-headstone', /light-reflective-/],
] as const) {
  test(`shows ${product} renders and applies the One Person template`, async ({ page }) => {
    await page.goto(`/${product}/select-template`, { waitUntil: 'domcontentloaded' });

    const gallery = page.getByRole('main');
    const cards = gallery.getByRole('button');
    const isLaser = product.startsWith('laser-');
    await expect(cards).toHaveText([
      /Blank/,
      /One Person/,
      /Two People/,
      /Family Memorial/,
      /Photo Tribute/,
      isLaser ? /Dove & Botanical/ : /Dove & Roses/,
    ]);
    for (const card of await cards.all()) {
      const preview = card.locator('img');
      await expect(preview).toHaveAttribute('src', previewName);
      await expect.poll(() => preview.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    }

    await gallery.getByRole('button', { name: 'One Person', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${product}/design-menu$`));
    await openSection(page, 'Design');
    await page.getByRole('button', { name: 'Add Your Inscriptions', exact: true }).click();
    await expect(page.getByRole('button', { name: /Edit inscription \d+: Alex Morgan/ })).toBeVisible();
  });
}

for (const [product, previewPrefix] of [
  ['bronze-plaque', 'bronze-'],
  ['laser-etched-black-granite-plaque', 'granite-plaque-'],
  ['full-colour-plaque', 'colour-plaque-'],
  ['traditional-engraved-plaque', 'traditional-plaque-'],
]) {
  test(`shows ${product} cards on mobile and opens the photo slot`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${product}/design-menu`);
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await openSection(page, 'Setup');
    await page
      .getByRole('link', { name: 'Select Template', exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(`/${product}/select-template$`), {
      timeout: 15_000,
    });
    await expect(
      page.getByRole('heading', { name: 'Select Template' }),
    ).toBeVisible();
    const gallery = page.getByRole('main');
    await expect(gallery.getByRole('button')).toHaveText([
      /Blank/,
      /Memorial Plaque/,
      /Dedication Plaque/,
      /Photo Plaque/,
      /Companion Plaque/,
      /Dove & Floral/,
    ]);
    await expect(gallery.locator(`img[src*="${previewPrefix}"]`)).toHaveCount(6);
    const photoPlaque = gallery.getByRole('button', { name: 'Photo Plaque', exact: true });
    await photoPlaque.scrollIntoViewIfNeeded();
    await expect.poll(() => photoPlaque.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await photoPlaque.click();

    await expect(page).toHaveURL(/\/design-menu$/);
    await page.getByRole('button', { name: 'Add Photo 1', exact: true }).click();
    const images = page.getByTestId('designer-images-panel');
    await expect(images).toBeVisible();
    if (product === 'full-colour-plaque') {
      await expect(images.getByText('Click to upload photo')).toBeVisible();
    } else {
      await expect(images.getByLabel('Photo placement')).toHaveValue('0');
    }
  });
}
