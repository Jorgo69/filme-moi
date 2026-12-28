/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 18:42
 * @ Description: Relie une troisième page, comme OBS, et vérifie image, sons et séparation des liens
 */
import { expect, type Page, test } from '@playwright/test';
import { button, device, expectLabels, expectPlaying, inviteOf, PHONE } from './helpers';

/** Compte, dans la page d'OBS, ce qui se voit et ce qui s'entend. */
const received = (obs: Page) =>
  obs.evaluate(() => {
    const videos = [...document.querySelectorAll('video')];
    const streams = videos.map((video) => video.srcObject as MediaStream);
    return {
      picture: videos.some((video) => video.videoWidth > 0 && getComputedStyle(video).opacity === '1'),
      sounds: streams.flatMap((stream) => stream.getAudioTracks()).filter((track) => !track.muted).length,
    };
  });

test('OBS reçoit l’image et les sons par son propre lien', async ({ browser }) => {
  const viewer = await device(browser, './');
  await viewer.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const invite = await inviteOf(viewer);
  const source = await device(browser, invite, PHONE);
  await button(source, 'Filmer').click();
  await expectLabels(viewer, 'En direct · caméra · son de l’autre appareil', source, 'En direct · caméra · son de cet appareil');

  await button(viewer, 'Envoyer vers OBS').click();
  await button(viewer, 'Copier le lien').click();
  const url = await viewer.evaluate(() => navigator.clipboard.readText());
  // Le lien d'OBS ne doit rien révéler de celui qui permet de filmer
  expect(url).toContain('#/o/');
  for (const part of invite.split('#/t/')[1]!.split('.')) expect(url).not.toContain(part);
  await expect(viewer.getByText('En attente d’OBS')).toBeVisible();

  const obs = await device(browser, url);
  await expect(viewer.getByText('OBS relié')).toBeVisible({ timeout: 40_000 });
  await viewer.screenshot({ path: 'test-results/obs-menu.png' });
  await expect.poll(() => received(obs), { timeout: 15_000 }).toEqual({ picture: true, sounds: 1 });
  await expectPlaying(obs);
  await obs.screenshot({ path: 'test-results/obs-image.png', omitBackground: true });
  await expect(obs.getByRole('button')).toHaveCount(0);

  await test.step('les réglages de l’image arrivent dans OBS', async () => {
    await button(viewer, 'Réglages de l’image').click();
    await viewer.getByRole('slider', { name: 'Zoom' }).fill('2');
    await expect(obs.locator('video').first()).toHaveCSS('transform', 'matrix(2, 0, 0, 2, 0, 0)');
    await button(viewer, 'Remettre à zéro').click();
    await expect(obs.locator('video').first()).toHaveCSS('transform', 'none');
  });

  await test.step('le micro de l’ordi s’ajoute, puis s’en va', async () => {
    await button(viewer, 'Choisir le son').click();
    await button(viewer, 'Les deux').click();
    await expect.poll(() => received(obs), { timeout: 15_000 }).toEqual({ picture: true, sounds: 2 });
    await button(viewer, 'L’autre appareil').click();
    await expect.poll(() => received(obs), { timeout: 15_000 }).toEqual({ picture: true, sounds: 1 });
  });

  await test.step('caméra éteinte : transparent, puis l’image revient', async () => {
    await button(viewer, 'Éteindre la caméra').click();
    await expect.poll(() => received(obs), { timeout: 15_000 }).toEqual({ picture: false, sounds: 1 });
    expect(await obs.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
    await button(viewer, 'Allumer la caméra').click();
    await expect.poll(() => received(obs), { timeout: 15_000 }).toEqual({ picture: true, sounds: 1 });
  });

  await test.step('arrêter et relancer sans toucher à OBS', async () => {
    await button(source, 'Arrêter').click();
    await expect(obs.locator('video')).toHaveCount(0, { timeout: 15_000 });
    await button(source, 'Filmer').click();
    await expect.poll(() => received(obs), { timeout: 15_000 }).toEqual({ picture: true, sounds: 1 });
  });

  await test.step('recharger OBS', async () => {
    await obs.reload();
    await expect.poll(() => received(obs), { timeout: 45_000 }).toEqual({ picture: true, sounds: 1 });
  });

  await test.step('un nouveau lien coupe l’ancien', async () => {
    await button(viewer, 'Envoyer vers OBS').click();
    await button(viewer, 'Nouveau lien').click();
    await expect(button(viewer, 'Copier le lien')).toBeVisible();
    await expect(obs.locator('video')).toHaveCount(0, { timeout: 15_000 });
    await expect(viewer.getByText('En attente d’OBS')).toBeVisible();
  });
});
