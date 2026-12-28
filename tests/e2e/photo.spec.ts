/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:13
 * @ Description: Prend des photos depuis les deux appareils et ouvre les vrais fichiers
 */
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { button, device, expectPlaying, inviteOf, PHONE, widthOf } from './helpers';

test('photo depuis chaque appareil, même pendant un enregistrement', async ({ browser }) => {
  const viewer = await device(browser, './');
  const source = await device(browser, await inviteOf(viewer), PHONE);
  await button(source, 'Filmer').click();
  await expect.poll(() => widthOf(viewer), { timeout: 40_000 }).toBeGreaterThan(0);
  const camera = await source.locator('video').evaluate((video: HTMLVideoElement) => [video.videoWidth, video.videoHeight]);
  const photos = viewer.getByRole('img', { name: 'Photo' });

  await button(viewer, 'Enregistrer').click();
  await expect(source.getByRole('timer')).toBeVisible();
  await button(viewer, 'Prendre une photo').click();
  // La personne filmée voit que l'autre a pris une photo
  await expect(source.getByText('Photo prise')).toBeAttached();
  await expect(photos).toHaveCount(1);
  await button(source, 'Prendre une photo').click();
  await expect(photos).toHaveCount(2);
  await viewer.screenshot({ path: 'test-results/photo-affiche.png' });
  await source.screenshot({ path: 'test-results/photo-filme.png' });

  // Ni le direct ni l'enregistrement ne s'arrêtent
  await expect(viewer.getByRole('timer')).toBeVisible();
  await expectPlaying(viewer);

  const waiting = viewer.waitForEvent('download');
  await viewer.getByRole('link', { name: 'Sauver', exact: true }).first().click();
  const download = await waiting;
  expect(download.suggestedFilename()).toMatch(/^filme-moi .*\.jpg$/);
  const base64 = (await readFile(await download.path())).toString('base64');
  const size = await viewer.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/jpeg;base64,${data}`;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  }, base64);
  // Taille de la caméra, pas celle de l'image réduite par le wifi
  expect(size).toEqual(camera);

  await button(viewer, 'Éteindre la caméra').click();
  for (const page of [viewer, source]) await expect(button(page, 'Prendre une photo')).toBeHidden();
});
