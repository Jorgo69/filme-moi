/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 21:05
 * @ Description: Aucun bouton caché : petites fenêtres, texte agrandi et toutes les langues
 */
import { expect, type Page, test } from '@playwright/test';
import { button, device, inviteOf, PHONE, widthOf } from './helpers';

const LANGUAGES = ['ar', 'en', 'es', 'fr', 'pt'];
// Ordi en petite fenêtre, téléphone debout, couché, et très petit téléphone
const SIZES = [[1024, 576], [800, 600], [390, 844], [844, 390], [320, 568]] as const;

/** Cherche les boutons cachés ou qui dépassent. Lancé dans la page. */
function findHidden(): string[] {
  const found: string[] = [];
  const name = (element: Element) => element.getAttribute('aria-label') ?? element.textContent?.trim() ?? '?';
  /** Note un élément qui sort de l'écran. */
  const inside = (element: Element): void => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    if (left < 0 || top < 0 || right > innerWidth + 0.5 || bottom > innerHeight + 0.5) found.push(`« ${name(element)} » dépasse`);
  };
  // Sans les choix d'un menu ouvert : ils peuvent défiler
  const buttons = [...document.querySelectorAll('nav button')].filter((one) => one.getClientRects().length > 0 && !one.closest('section'));
  // La pastille d'état : sa longueur change avec la langue
  for (const one of document.querySelectorAll('[role=status]')) inside(one);
  for (const one of buttons) {
    inside(one);
    // Le doigt doit toucher ce bouton, et pas ce qui serait dessus
    const { x, y, width, height } = one.getBoundingClientRect();
    if (!one.contains(document.elementFromPoint(x + width / 2, y + height / 2))) found.push(`« ${name(one)} » caché`);
  }
  return found;
}

/** Ouvre chaque menu et vérifie qu'il tient dans l'écran sans cacher un bouton. */
async function check(page: Page): Promise<string[]> {
  const found = (await page.evaluate(findHidden)).map((one) => `menus fermés, ${one}`);
  const menus = page.locator('nav button[aria-expanded]:visible');
  for (let index = 0; index < (await menus.count()); index += 1) {
    await menus.nth(index).click();
    found.push(...(await page.evaluate(findHidden)).map((one) => `menu ${index}, ${one}`));
    const panel = await page.locator('nav section').boundingBox();
    const { width, height } = page.viewportSize()!;
    if (!panel || panel.x < 0 || panel.y < 0 || panel.x + panel.width > width + 0.5) found.push(`menu ${index} coupé (${width}×${height}) ${JSON.stringify(panel)}`);
    // Assez haut pour servir, même s'il faut défiler dedans
    if (panel && panel.height < 90) found.push(`menu ${index} trop petit : ${panel.height}`);
    await menus.nth(index).click();
  }
  return found;
}

test('aucun bouton caché, dans chaque taille d’écran et de texte', async ({ browser }) => {
  const viewer = await device(browser, './');
  const source = await device(browser, await inviteOf(viewer), PHONE);
  // En espagnol : les textes les plus longs
  for (const page of [viewer, source]) await page.getByRole('combobox').selectOption('es');
  await button(source, 'Filmar').click();
  await expect.poll(() => widthOf(viewer), { timeout: 40_000 }).toBeGreaterThan(0);

  for (const page of [viewer, source]) {
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      for (const scale of ['100%', '125%']) {
        await page.evaluate((size) => (document.documentElement.style.fontSize = size), scale);
        expect.soft(await check(page), `${page === viewer ? 'affiche' : 'filme'} ${width}×${height} à ${scale}`).toEqual([]);
      }
    }
  }
  await viewer.setViewportSize({ width: 320, height: 568 });
  await viewer.screenshot({ path: 'test-results/petit-affiche.png' });
});

for (const language of LANGUAGES) {
  test(`l’accueil ne dépasse pas : ${language}`, async ({ browser }) => {
    const page = await device(browser, './', PHONE);
    await page.getByRole('combobox').selectOption(language);
    for (const width of [320, 390, 768, 1024]) {
      await page.setViewportSize({ width, height: 700 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width} px`).toBeLessThanOrEqual(0);
    }
    await page.setViewportSize(PHONE);
    await page.screenshot({ path: `test-results/accueil-${language}.png`, fullPage: true });
  });
}
