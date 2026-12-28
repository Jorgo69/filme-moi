/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 21:00
 * @ Description: Change le fond derrière un personnage dessiné, à l'écran, dans la vidéo et dans OBS
 */
import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';
import { button, COMPUTER, device, inviteOf, widthOf } from './helpers';

/** Remplace la caméra par un personnage qui bouge devant un mur bleu et un cadre brun. */
function drawnPerson(): void {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [1280, 720];
  const context = canvas.getContext('2d')!;
  const oval = (x: number, y: number, w: number, h: number, color: string): void => {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(x, y, w, h, 0, 0, 7);
    context.fill();
  };
  setInterval(() => {
    const x = 640 + Math.sin(performance.now() / 700) * 60;
    context.fillStyle = '#8fb0c8';
    context.fillRect(0, 0, 1280, 720);
    context.fillStyle = '#a07850';
    context.fillRect(1000, 80, 200, 300);
    oval(x, 760, 330, 260, '#2b3f6b');
    context.fillStyle = '#b98562';
    context.fillRect(x - 55, 430, 110, 110);
    oval(x, 310, 125, 165, '#c99470');
    oval(x, 205, 135, 85, '#2a1c14');
    for (const eye of [-45, 45]) {
      oval(x + eye, 300, 14, 8, '#fff');
      oval(x + eye, 300, 7, 7, '#222');
    }
    oval(x, 350, 14, 20, '#b07c5c');
    oval(x, 400, 38, 9, '#9a4a48');
  }, 33);
  navigator.mediaDevices.getUserMedia = async () => canvas.captureStream(30);
}

/** Lit la couleur du mur, en haut à gauche, et celle du torse. */
const colors = (page: Page, selector = 'video') =>
  page.locator(selector).first().evaluate((video: HTMLVideoElement) => {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [64, 36];
    const context = canvas.getContext('2d')!;
    context.drawImage(video, 0, 0, 64, 36);
    const at = (x: number, y: number) => [...context.getImageData(x, y, 1, 1).data.slice(0, 3)];
    return { wall: at(4, 4), body: at(32, 33) };
  });
/** Vrai si deux couleurs se ressemblent, malgré la compression. */
const near = (one: number[], other: number[]) => one.every((value, index) => Math.abs(value - other[index]!) < 25);
const [RED, WALL, BODY] = [[255, 0, 0], [143, 176, 200], [43, 63, 107]];

test('sans carte graphique, le fond s’arrête seul et les boutons répondent', async ({ browser }) => {
  const viewer = await device(browser, './');
  const source = await device(browser, await inviteOf(viewer), COMPUTER, drawnPerson);
  await button(source, 'Filmer').click();
  await expect.poll(() => widthOf(viewer), { timeout: 40_000 }).toBeGreaterThan(0);
  await button(viewer, 'Réglages de l’image').click();
  await button(viewer, 'Flou').click();
  await expect(viewer.getByText('Cet appareil n’arrive pas à changer le fond')).toBeVisible({ timeout: 40_000 });
  await expect(button(viewer, 'Normal')).toHaveAttribute('aria-pressed', 'true');
});

test('le fond change à l’écran, dans la vidéo et dans OBS', async ({ playwright, browser: phone }) => {
  // La carte graphique de l'ordi : sans elle, la découpe est trop lente
  const { executablePath } = test.info().project.use.launchOptions ?? {};
  const browser = await playwright.chromium.launch({ ...(executablePath ? { executablePath } : {}), args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--ignore-certificate-errors'] });
  const viewer = await device(browser, test.info().project.use.baseURL!);
  await viewer.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const loaded: string[] = [];
  viewer.on('request', (request) => loaded.push(request.url()));
  // Un autre navigateur : le téléphone ne doit pas peser sur la carte graphique de l'ordi
  const source = await device(phone, await inviteOf(viewer), COMPUTER, drawnPerson);
  await button(source, 'Filmer').click();
  await expect.poll(() => widthOf(viewer), { timeout: 40_000 }).toBeGreaterThan(0);
  await expect.poll(async () => near((await colors(viewer)).wall, WALL)).toBe(true);
  // Rien de lourd tant que personne ne le demande
  expect(loaded.filter((url) => url.includes('selfie'))).toEqual([]);

  await button(viewer, 'Réglages de l’image').click();
  await expect(source.getByRole('group', { name: 'Fond' })).toHaveCount(0);
  await button(viewer, 'Uni').click();
  await viewer.locator('input[type=color]').fill('#ff0000');
  await expect.poll(async () => near((await colors(viewer)).wall, RED), { timeout: 20_000 }).toBe(true);
  expect(near((await colors(viewer)).body, BODY)).toBe(true);
  await viewer.screenshot({ path: 'test-results/fond-uni.png' });

  await test.step('dans une photo, à la taille de la caméra', async () => {
    await button(viewer, 'Prendre une photo').click();
    const photo = viewer.getByRole('img', { name: 'Photo' });
    await expect(photo).toHaveCount(1, { timeout: 15_000 });
    const seen = await photo.evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      const canvas = document.createElement('canvas');
      [canvas.width, canvas.height] = [64, 36];
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0, 64, 36);
      const at = (x: number, y: number) => [...context.getImageData(x, y, 1, 1).data.slice(0, 3)];
      return { wall: at(4, 4), body: at(32, 33), size: [image.naturalWidth, image.naturalHeight] };
    });
    expect([near(seen.wall, RED), near(seen.body, BODY), seen.size]).toEqual([true, true, [1280, 720]]);
  });

  await test.step('dans OBS', async () => {
    await button(viewer, 'Envoyer vers OBS').click();
    await button(viewer, 'Copier le lien').click();
    const obs = await device(browser, await viewer.evaluate(() => navigator.clipboard.readText()));
    await expect(obs.locator('video').first()).toBeAttached({ timeout: 40_000 });
    await expect.poll(async () => near((await colors(obs)).wall, RED), { timeout: 20_000 }).toBe(true);
    await obs.close();
  });

  await test.step('dans la vidéo, et changer de fond ne la coupe pas', async () => {
    await button(viewer, 'Enregistrer').click();
    await viewer.waitForTimeout(2500);
    await button(viewer, 'Réglages de l’image').click();
    await button(viewer, 'Flou').click();
    await viewer.waitForTimeout(1500);
    await viewer.screenshot({ path: 'test-results/fond-flou.png' });
    await button(viewer, 'Finir l’enregistrement').click();
    // Un seul fichier vidéo ; la photo d'avant est aussi dans la liste
    const save = viewer.getByRole('link', { name: 'Sauver', exact: true }).and(viewer.locator('a:not([download$=".jpg"])'));
    await expect(save).toHaveCount(1);
    const waiting = viewer.waitForEvent('download');
    await save.click();
    const base64 = (await readFile(await (await waiting).path())).toString('base64');
    await source.evaluate(async (data) => {
      const video = document.createElement('video');
      video.id = 'file';
      video.muted = true;
      video.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(data), (char) => char.charCodeAt(0))]));
      document.body.append(video);
      video.currentTime = 1;
      await new Promise((resolve) => (video.onseeked = resolve));
    }, base64);
    const film = await colors(source, '#file');
    expect(await source.locator('#file').evaluate((video: HTMLVideoElement) => video.duration)).toBeGreaterThan(3);
    expect([near(film.wall, RED), near(film.body, BODY)]).toEqual([true, true]);
  });

  await button(viewer, 'Normal').click();
  await expect.poll(async () => near((await colors(viewer)).wall, WALL)).toBe(true);
  await browser.close();
});
