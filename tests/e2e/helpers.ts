/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:50
 * @ Description: Gestes communs aux essais : ouvrir un appareil, lire l'état
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 21:00
 */
import { type Browser, expect, type Page } from '@playwright/test';

export const PHONE = { width: 390, height: 844 };
export const COMPUTER = { width: 1280, height: 720 };

/** Ouvre une page dans une session séparée, comme un autre appareil. */
export async function device(browser: Browser, url: string, viewport = COMPUTER, prepare?: () => void): Promise<Page> {
  const context = await browser.newContext({ locale: 'fr-FR', ignoreHTTPSErrors: true, viewport });
  // Lancé dans la page avant le site, par exemple pour changer de caméra
  if (prepare) await context.addInitScript(prepare);
  const page = await context.newPage();
  // Une erreur cachée dans la page doit faire échouer l'essai
  page.on('pageerror', (error) => expect.soft(error.message).toBe(''));
  // Quelque chose d'utile a été bloqué par la protection du site
  page.on('console', (message) => expect.soft(message.text()).not.toContain('Content Security Policy'));
  await page.goto(url);
  return page;
}

/** Lit le lien contenu dans le QR code. */
export async function inviteOf(viewer: Page): Promise<string> {
  return (await viewer.locator('[data-url]').getAttribute('data-url'))!;
}

/** Vérifie que la lecture avance vraiment (image ou son). */
export async function expectPlaying(viewer: Page): Promise<void> {
  const time = () => viewer.locator('video').evaluate((video: HTMLVideoElement) => video.currentTime);
  // Deux mesures proches : le compteur repart de zéro quand la caméra s'éteint puis revient
  await expect(async () => {
    const before = await time();
    await viewer.waitForTimeout(800);
    expect(await time()).toBeGreaterThan(before + 0.4);
  }).toPass({ timeout: 15_000 });
}

/** Donne la largeur de l'image reçue : 0 quand il n'y a que du son. */
export const widthOf = (viewer: Page) => viewer.locator('video').evaluate((video: HTMLVideoElement) => video.videoWidth);
export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Vérifie que chaque écran dit la même chose, de son point de vue. */
export async function expectLabels(viewer: Page, onViewer: string, source: Page, onSource: string): Promise<void> {
  await expect(viewer.getByRole('status')).toHaveText(onViewer, { timeout: 40_000 });
  await expect(source.getByRole('status')).toHaveText(onSource);
}

/** Vérifie qu'un micro capte vraiment : le faux micro de Chromium émet des bips. */
export async function expectLevel(page: Page, name: string): Promise<void> {
  const level = async () => Number(await page.getByRole('meter', { name }).getAttribute('aria-valuenow'));
  await expect.poll(level, { intervals: [100], timeout: 10_000 }).toBeGreaterThan(0);
}
