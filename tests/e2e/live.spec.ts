/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Relie deux appareils simulés et vérifie image, son seul et commandes
 * @ Modified by: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Modified time: Lundi 28 Décembre 2026 16:24
 */
import { expect, test } from '@playwright/test';
import { button, device, expectLabels, expectLevel, expectPlaying, inviteOf, PHONE, widthOf } from './helpers';

test('un téléphone filme pour un ordi', async ({ browser }) => {
  const viewer = await device(browser, './');
  await expect(viewer.getByText('En attente de l’autre appareil')).toBeVisible();
  await viewer.screenshot({ path: 'test-results/affiche-attente.png' });

  const source = await device(browser, await inviteOf(viewer), PHONE);
  await source.screenshot({ path: 'test-results/filme-pret.png' });
  await button(source, 'Filmer').click();
  await expectLabels(viewer, 'En direct · caméra · son de l’autre appareil', source, 'En direct · caméra · son de cet appareil');
  await expectPlaying(viewer);
  expect(await widthOf(viewer)).toBeGreaterThan(0);
  await viewer.screenshot({ path: 'test-results/affiche-direct.png' });

  await test.step('l’image s’éteint, le son continue, l’image revient', async () => {
    await button(viewer, 'Éteindre la caméra').click();
    await expectLabels(viewer, 'En direct · son de l’autre appareil', source, 'En direct · son de cet appareil');
    await button(viewer, 'Allumer la caméra').click();
    await expectLabels(viewer, 'En direct · caméra · son de l’autre appareil', source, 'En direct · caméra · son de cet appareil');
    await expectPlaying(viewer);
    await expect.poll(() => widthOf(viewer)).toBeGreaterThan(0);
  });

  await test.step('arrêter et relancer plusieurs fois, sans perdre la liaison', async () => {
    for (let turn = 0; turn < 4; turn += 1) {
      await button(turn % 2 ? source : viewer, 'Arrêter').click();
      await expectLabels(viewer, 'Appareil relié', source, 'Rien n’est envoyé');
      await button(source, 'Filmer').click();
      await expectLabels(viewer, 'En direct · caméra · son de l’autre appareil', source, 'En direct · caméra · son de cet appareil');
      await expectPlaying(viewer);
    }
  });

  await test.step('recharger la page remet le QR code, puis on peut revenir', async () => {
    await source.reload();
    await expect(viewer.getByRole('status')).toHaveText('En attente de l’autre appareil', { timeout: 15_000 });
    await button(source, 'Filmer').click();
    await expectLabels(viewer, 'En direct · caméra · son de l’autre appareil', source, 'En direct · caméra · son de cet appareil');
  });
});

test('deux téléphones, son seul, caméra demandée à distance', async ({ browser }) => {
  const viewer = await device(browser, './', PHONE);
  await viewer.screenshot({ path: 'test-results/affiche-telephone.png', fullPage: true });
  const source = await device(browser, await inviteOf(viewer), PHONE);
  await button(source, 'Son seul').click();
  await expectLabels(viewer, 'En direct · son de l’autre appareil', source, 'En direct · son de cet appareil');
  await expectPlaying(viewer);
  expect(await widthOf(viewer)).toBe(0);
  await viewer.screenshot({ path: 'test-results/affiche-son.png' });

  // La caméra ne doit pas s'ouvrir toute seule
  await button(viewer, 'Allumer la caméra').click();
  await expect(source.getByRole('alert')).toContainText('demande ta caméra');
  await expect(viewer.getByRole('status')).toHaveText('En direct · son de l’autre appareil');
  await source.screenshot({ path: 'test-results/filme-demande.png' });
  await button(source, 'Allumer la caméra').click();
  await expect(viewer.getByRole('status')).toHaveText('En direct · caméra · son de l’autre appareil');
  await expect.poll(() => widthOf(viewer)).toBeGreaterThan(0);
});

test('le lien se copie et un lien abîmé est expliqué', async ({ browser }) => {
  const viewer = await device(browser, './');
  await viewer.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await button(viewer, 'Copier le lien').click();
  await expect(button(viewer, 'Lien copié')).toBeVisible();
  expect(await viewer.evaluate(() => navigator.clipboard.readText())).toBe(await inviteOf(viewer));

  const broken = await device(browser, './#/t/casse', PHONE);
  await expect(broken.getByRole('alert')).toContainText('Ce lien est incomplet');
});

test('le son vient d’un appareil, de l’autre, des deux ou d’aucun', async ({ browser }) => {
  const viewer = await device(browser, './');
  const source = await device(browser, await inviteOf(viewer), PHONE);
  await button(source, 'Filmer').click();
  await expectLabels(viewer, 'En direct · caméra · son de l’autre appareil', source, 'En direct · caméra · son de cet appareil');
  for (const page of [viewer, source]) await button(page, 'Choisir le son').click();
  await expectLevel(viewer, 'Niveau de l’autre micro');
  await expectLevel(source, 'Niveau de ce micro');

  await test.step('demandé depuis l’appareil qui filme, accepté sur l’autre', async () => {
    await button(source, 'Les deux').click();
    await expect(viewer.getByRole('alert')).toContainText('demande ton micro');
    await expect(source.getByRole('status')).toHaveText('En direct · caméra · son de cet appareil');
    await button(viewer, 'Les deux').click();
    await expectLabels(viewer, 'En direct · caméra · son des deux', source, 'En direct · caméra · son des deux');
    await expectLevel(viewer, 'Niveau de ce micro');
    await viewer.screenshot({ path: 'test-results/son-affiche.png' });
    await source.screenshot({ path: 'test-results/son-filme.png' });
  });

  await test.step('caméra du téléphone avec le micro de l’ordi', async () => {
    await button(source, 'L’autre appareil').click();
    await expectLabels(viewer, 'En direct · caméra · son de cet appareil', source, 'En direct · caméra · son de l’autre appareil');
  });

  await test.step('aucun son, puis retour au premier', async () => {
    await button(viewer, 'Aucun').click();
    await expectLabels(viewer, 'En direct · caméra · sans son', source, 'En direct · caméra · sans son');
    await button(viewer, 'L’autre appareil').click();
    await expectLabels(viewer, 'En direct · caméra · son de l’autre appareil', source, 'En direct · caméra · son de cet appareil');
  });
});
