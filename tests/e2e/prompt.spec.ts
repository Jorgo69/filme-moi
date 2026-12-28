/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:25
 * @ Description: Écrit un texte sur un appareil et le fait défiler sur l'autre
 */
import { expect, type Page, test } from '@playwright/test';
import { button, device, expectLabels, inviteOf, PHONE, widthOf } from './helpers';

const TEXT = Array.from({ length: 40 }, (_, index) => `Phrase numéro ${index + 1} à lire devant la caméra.`).join('\n');
const LABEL = 'Texte à lire pendant qu’on filme';

/** La zone de texte affichée au-dessus de l'image. */
const view = (page: Page) => page.getByRole('region', { name: LABEL }).filter({ hasText: 'Phrase numéro 1 ' }).locator('[tabindex="0"]');
const scrollOf = (page: Page) => view(page).evaluate((box) => box.scrollTop);

test('le texte écrit sur l’ordi défile sur le téléphone', async ({ browser }) => {
  const viewer = await device(browser, './');
  const link = await inviteOf(viewer);
  const source = await device(browser, link, PHONE);
  await button(source, 'Filmer').click();
  await expect.poll(() => widthOf(viewer), { timeout: 40_000 }).toBeGreaterThan(0);

  await button(viewer, 'Texte à lire').click();
  await viewer.getByRole('textbox', { name: LABEL }).fill(TEXT);
  // Rien ne part tant qu'on écrit
  await expect(view(source)).toBeHidden();
  await button(viewer, 'Afficher ce texte').click();
  await expect(view(source)).toBeVisible();
  await expect(view(viewer)).toBeHidden();
  await viewer.screenshot({ path: 'test-results/texte-menu.png' });
  expect(await scrollOf(source)).toBe(0);

  await test.step('lancé par l’ordi, mis en pause par le téléphone', async () => {
    await button(viewer, 'Défiler').click();
    await expect.poll(() => scrollOf(source)).toBeGreaterThan(30);
    await source.screenshot({ path: 'test-results/texte-filme.png' });
    await button(source, 'Pause').click();
    await expect(button(viewer, 'Défiler')).toBeVisible();
    const stopped = await scrollOf(source);
    await source.waitForTimeout(700);
    expect(await scrollOf(source)).toBe(stopped);
    await button(viewer, 'Revenir au début').click();
    await expect.poll(() => scrollOf(source)).toBe(0);
  });

  await test.step('affiché ici, sur les deux, puis caché', async () => {
    await button(viewer, 'Cet appareil').click();
    await expect(view(viewer)).toBeVisible();
    await expect(view(source)).toBeHidden();
    await button(viewer, 'Les deux').click();
    await expect(view(source)).toBeVisible();
    // Ouvrir un autre menu ferme celui du texte
    await button(viewer, 'Choisir le son').click();
    await expect(viewer.getByRole('textbox')).toBeHidden();
    await button(viewer, 'Prendre une photo').click();
    await expect(viewer.getByRole('img', { name: 'Photo' })).toBeVisible();
    await button(viewer, 'Choisir le son').click();
    await expect(viewer.getByText('Photo prise')).toBeHidden();
    await viewer.screenshot({ path: 'test-results/texte-affiche.png' });
  });

  await test.step('le téléphone recharge la page et retrouve le texte', async () => {
    await source.reload();
    await button(source, 'Filmer').click();
    await expectLabels(viewer, 'En direct · caméra · son de l’autre appareil', source, 'En direct · caméra · son de cet appareil');
    await expect(view(source)).toBeVisible();
    await button(source, 'Texte à lire').click();
    await source.screenshot({ path: 'test-results/texte-menu-tel.png' });
    await button(source, 'Caché').click();
    for (const page of [viewer, source]) await expect(view(page)).toBeHidden();
  });
});
