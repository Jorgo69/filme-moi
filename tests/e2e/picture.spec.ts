/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:55
 * @ Description: Règle l'image d'un appareil à l'autre, et vérifie la photo, la vidéo et la langue
 */
import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';
import { button, device, inviteOf, PHONE, widthOf } from './helpers';

/** Bouge un curseur, comme avec le doigt. */
const slide = (page: Page, name: string, value: number) => page.getByRole('slider', { name }).fill(String(value));

/** Sauve le fichier le plus récent et donne la lumière de son fond, de 0 à 255. */
async function lightOf(viewer: Page, tag: 'img' | 'video'): Promise<{ light: number; size: number[] }> {
  const waiting = viewer.waitForEvent('download');
  await viewer.getByRole('link', { name: /Sauver/ }).first().click();
  const base64 = (await readFile(await (await waiting).path())).toString('base64');
  return viewer.evaluate(
    async ([data, kind]) => {
      const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(data!), (char) => char.charCodeAt(0))]));
      const element = document.createElement(kind as 'img' | 'video');
      if (element instanceof HTMLVideoElement) element.muted = true;
      await new Promise((resolve, reject) => {
        element.addEventListener(kind === 'img' ? 'load' : 'seeked', resolve, { once: true });
        element.addEventListener('error', () => reject(new Error('fichier illisible')), { once: true });
        element.src = url;
        // Au milieu : la toute première image peut être vide
        if (element instanceof HTMLVideoElement) element.currentTime = 1.5;
      });
      const [width, height] = element instanceof HTMLVideoElement ? [element.videoWidth, element.videoHeight] : [element.naturalWidth, element.naturalHeight];
      const canvas = document.createElement('canvas');
      [canvas.width, canvas.height] = [width, height];
      const context = canvas.getContext('2d')!;
      context.drawImage(element, 0, 0);
      // Le bord gauche, au milieu : le dessin qui tourne au centre n'y passe jamais
      const { data: pixels } = context.getImageData(Math.round(width * 0.05), Math.round(height / 2), 20, 20);
      return { light: pixels.reduce((sum, value, index) => (index % 4 === 3 ? sum : sum + value), 0) / 1200, size: [width, height] };
    },
    [base64, tag],
  );
}

test('les réglages de l’image suivent partout', async ({ browser }) => {
  const viewer = await device(browser, './');
  const source = await device(browser, await inviteOf(viewer), PHONE);
  await button(source, 'Filmer').click();
  await expect.poll(() => widthOf(viewer), { timeout: 40_000 }).toBeGreaterThan(0);
  const photos = viewer.getByRole('img', { name: 'Photo' });

  // Zoomer d'abord : les deux photos comparées montrent ainsi la même chose
  await button(source, 'Réglages de l’image').click();
  await slide(source, 'Zoom', 2);
  await expect(viewer.locator('video')).toHaveCSS('transform', 'matrix(2, 0, 0, 2, 0, 0)');
  await button(viewer, 'Prendre une photo').click();
  await expect(photos).toHaveCount(1, { timeout: 15_000 });
  const before = await lightOf(viewer, 'img');
  const camera = await source.locator('video').evaluate((video: HTMLVideoElement) => [video.videoWidth, video.videoHeight]);
  expect(before.size).toEqual(camera);

  await test.step('réglé sur le téléphone, vu des deux côtés', async () => {
    await slide(source, 'Luminosité', 0.5);
    await button(viewer, 'Réglages de l’image').click();
    await expect(viewer.getByRole('slider', { name: 'Luminosité' })).toHaveValue('0.5');
    for (const page of [viewer, source]) await expect(page.locator('video')).toHaveCSS('filter', 'brightness(0.5) contrast(1)');
    await viewer.screenshot({ path: 'test-results/image-affiche.png' });
    await source.screenshot({ path: 'test-results/image-filme.png' });
  });

  await test.step('la photo et la vidéo portent les réglages', async () => {
    await button(viewer, 'Prendre une photo').click();
    await expect(photos).toHaveCount(2, { timeout: 15_000 });
    const photo = await lightOf(viewer, 'img');
    expect(photo.size).toEqual(before.size);
    // Moitié moins de lumière
    expect(photo.light / before.light).toBeCloseTo(0.5, 1);
    // Deux couleurs trop sombres se ressembleraient toujours
    expect(photo.light).toBeGreaterThan(15);

    await button(viewer, 'Enregistrer').click();
    await viewer.waitForTimeout(4000);
    await button(viewer, 'Finir l’enregistrement').click();
    await expect(viewer.getByRole('link', { name: 'Sauver', exact: true })).toHaveCount(1);
    const film = await lightOf(viewer, 'video');
    expect(Math.abs(film.light - photo.light)).toBeLessThan(5);
  });

  await test.step('remettre à zéro, depuis l’ordi', async () => {
    await button(viewer, 'Remettre à zéro').click();
    for (const page of [viewer, source]) await expect(page.locator('video')).toHaveCSS('filter', 'none');
    await expect(button(source, 'Remettre à zéro')).toBeDisabled();
  });
});

test('la langue change sans perdre le QR code, et reste choisie', async ({ browser }) => {
  const page = await device(browser, './');
  const invite = await inviteOf(page);
  await page.getByRole('combobox', { name: 'Langue' }).selectOption('es');
  await expect(button(page, 'Copiar el enlace')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  expect(await inviteOf(page)).toBe(invite);
  await page.reload();
  await expect(button(page, 'Copiar el enlace')).toBeVisible();
});
