/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 16:50
 * @ Description: Enregistre pour de vrai, puis rouvre le fichier sauvé pour le vérifier
 */
import { readFile } from 'node:fs/promises';
import { type Browser, expect, type Page, test } from '@playwright/test';
import { button, device, expectLabels, inviteOf, PHONE, widthOf } from './helpers';

/** Relie un ordi qui affiche et un téléphone qui filme. */
async function pair(browser: Browser, start: 'Filmer' | 'Son seul' = 'Filmer'): Promise<[viewer: Page, source: Page]> {
  const viewer = await device(browser, './');
  const source = await device(browser, await inviteOf(viewer), PHONE);
  await button(source, start).click();
  await expect(viewer.getByRole('status')).toContainText('En direct', { timeout: 40_000 });
  if (start === 'Filmer') await expect.poll(() => widthOf(viewer), { timeout: 15_000 }).toBeGreaterThan(0);
  return [viewer, source];
}

/** Attend que le voyant REC des deux écrans dépasse une durée. */
async function expectRec(pages: Page[], seconds: number): Promise<void> {
  for (const page of pages) {
    const time = async () => Number(/(\d+):(\d+)/.exec(await page.getByRole('timer').innerText())?.[2]);
    await expect.poll(time, { timeout: 15_000 }).toBeGreaterThanOrEqual(seconds);
  }
}

/** Sauve le n-ième fichier de la liste (0 = le plus récent), puis lit le vrai fichier : durée, image, force du son. */
async function openTake(viewer: Page, index = 0) {
  const waiting = viewer.waitForEvent('download');
  await viewer.getByRole('link', { name: /Sauver/ }).nth(index).click();
  const download = await waiting;
  const base64 = (await readFile(await download.path())).toString('base64');
  const content = await viewer.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
    const video = document.createElement('video');
    video.muted = true;
    video.src = URL.createObjectURL(new Blob([bytes]));
    await new Promise((resolve, reject) => {
      video.onloadeddata = resolve;
      video.onerror = () => reject(new Error('fichier illisible'));
    });
    const sound = await new AudioContext().decodeAudioData(bytes.buffer.slice(0));
    const peak = sound.getChannelData(0).reduce((max, value) => Math.max(max, Math.abs(value)), 0);
    return { width: video.videoWidth, duration: video.duration, sound: sound.duration, peak };
  }, base64);
  return { name: download.suggestedFilename(), ...content };
}

test('enregistre depuis chaque appareil, avec le bon son', async ({ browser }) => {
  const [viewer, source] = await pair(browser);

  await test.step('lancé par l’ordi, arrêté par le téléphone', async () => {
    await button(viewer, 'Enregistrer').click();
    await expectRec([viewer, source], 3);
    await viewer.screenshot({ path: 'test-results/rec-affiche.png' });
    await source.screenshot({ path: 'test-results/rec-filme.png' });
    await button(source, 'Finir l’enregistrement').click();
    for (const page of [viewer, source]) await expect(page.getByRole('timer')).toBeHidden();
    await viewer.screenshot({ path: 'test-results/rec-fini.png' });

    const take = await openTake(viewer);
    expect(take.name).toMatch(/^filme-moi \d{4}-\d\d-\d\d \d\dh\d\dm\d\d\.mp4$/);
    expect(take.width).toBeGreaterThan(0);
    expect(take.duration).toBeGreaterThan(2.5);
    expect(take.sound).toBeGreaterThan(2.5);
    expect(take.peak).toBeGreaterThan(0.01);
    await button(viewer, 'Retirer').click();
  });

  // Le micro du téléphone est coupé : un son dans le fichier vient forcément de l'ordi
  for (const [choice, heard] of [['Cet appareil', true], ['Aucun', false]] as const) {
    await test.step(`lancé par le téléphone, son : ${choice}`, async () => {
      await button(viewer, 'Choisir le son').click();
      await button(viewer, choice).click();
      await expect(source.getByRole('status')).toContainText(heard ? 'son de l’autre appareil' : 'sans son');
      await button(viewer, 'Choisir le son').click();
      await button(source, 'Enregistrer').click();
      await expectRec([source, viewer], 3);
      await button(viewer, 'Finir l’enregistrement').click();
      const take = await openTake(viewer);
      if (heard) expect(take.peak).toBeGreaterThan(0.01);
      else expect(take.peak).toBeLessThan(0.001);
      await button(viewer, 'Retirer').click();
    });
  }
});

test('garde tout si la caméra change ou si la liaison se coupe', async ({ browser }) => {
  const [viewer, source] = await pair(browser);
  await button(viewer, 'Enregistrer').click();
  await expectRec([viewer, source], 2);

  // La caméra s'éteint : la vidéo est gardée et le son continue dans un autre fichier
  await button(source, 'Éteindre la caméra').click();
  await expect(viewer.getByRole('link', { name: 'Sauver', exact: true })).toHaveCount(1);
  await expectRec([viewer, source], 5);

  await source.close();
  await expect(viewer.getByRole('status')).toHaveText('En attente de l’autre appareil', { timeout: 20_000 });
  await expect(viewer.getByRole('timer')).toBeHidden();
  await expect(viewer.getByRole('link', { name: 'Sauver', exact: true })).toHaveCount(2);
  await viewer.screenshot({ path: 'test-results/rec-coupe.png' });

  const [video, sound] = [await openTake(viewer, 1), await openTake(viewer, 0)];
  expect(video.width).toBeGreaterThan(0);
  expect([sound.width, /\.(m4a|webm)$/.test(sound.name)]).toEqual([0, true]);
  expect(sound.peak).toBeGreaterThan(0.01);
});

test('enregistre le son seul, puis l’image quand elle arrive', async ({ browser }) => {
  const [viewer, source] = await pair(browser, 'Son seul');
  await expectLabels(viewer, 'En direct · son de l’autre appareil', source, 'En direct · son de cet appareil');
  await button(viewer, 'Enregistrer').click();
  await expectRec([viewer, source], 2);
  await button(source, 'Allumer la caméra').click();
  await expect(viewer.getByRole('link', { name: 'Sauver', exact: true })).toHaveCount(1);
  await expect.poll(() => widthOf(viewer)).toBeGreaterThan(0);
  await viewer.waitForTimeout(2000);
  await button(viewer, 'Finir l’enregistrement').click();
  await expect(viewer.getByRole('link', { name: 'Sauver', exact: true })).toHaveCount(2);
  expect((await openTake(viewer, 1)).width).toBe(0);
  const film = await openTake(viewer, 0);
  expect(film.width).toBeGreaterThan(0);
  expect(film.peak).toBeGreaterThan(0.01);
});
