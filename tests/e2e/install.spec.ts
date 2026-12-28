/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:05
 * @ Description: Le site est installable et s'ouvre sans internet
 */
import { expect, test } from '@playwright/test';
import { button, COMPUTER, device, inviteOf } from './helpers';

test('le navigateur accepte le site comme application', async ({ browser }) => {
  const page = await device(browser, './');
  const session = await page.context().newCDPSession(page);
  const manifest = await session.send('Page.getAppManifest');
  expect(manifest.errors).toEqual([]);
  expect(manifest.url).toContain('/filme-moi/manifest.webmanifest');
  const { installabilityErrors } = await session.send('Page.getInstallabilityErrors');
  // Une session d'essai est privée : c'est le seul reproche attendu
  expect(installabilityErrors.map((error) => error.errorId).filter((id) => id !== 'in-incognito')).toEqual([]);
});

test('le bouton « Installer » apparaît quand le navigateur le permet', async ({ browser }) => {
  const page = await device(browser, './', COMPUTER);
  await expect(button(page, 'Installer l’application')).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt: async () => {} })));
  await button(page, 'Installer l’application').click();
  await expect(button(page, 'Installer l’application')).toHaveCount(0);
});

test('sans internet, la page et un lien reçu s’ouvrent quand même', async ({ browser }) => {
  const page = await device(browser, './');
  const invite = await inviteOf(page);
  await page.evaluate(async () => void (await navigator.serviceWorker.ready));
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator('[data-url]')).toBeVisible();

  const source = await page.context().newPage();
  await source.goto(invite);
  await expect(button(source, 'Filmer')).toBeVisible();
  // Le secret du lien ne doit être écrit nulle part
  const kept = await source.evaluate(async () => {
    const names = await caches.keys();
    const requests = await Promise.all(names.map(async (name) => (await caches.open(name)).keys()));
    return requests.flat().map((request) => request.url);
  });
  expect(kept.length).toBeGreaterThan(1);
  expect(kept.join()).not.toContain('#');
});
