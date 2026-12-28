/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:13
 * @ Description: Vérifie qu'une donnée reçue est bien une photo
 */
import { expect, it } from 'vitest';
import { PHOTO_MAX_BYTES, readPhoto } from '../../src/media/photo';

const jpeg = [0xff, 0xd8, 0xff, 0xe0];

it('accepts a JPEG, whatever its container', () => {
  expect(readPhoto(new Uint8Array(jpeg))).toMatchObject({ size: 4, type: 'image/jpeg' });
  expect(readPhoto(new Uint8Array(jpeg).buffer)?.size).toBe(4);
  // Une vue au milieu d'une mémoire plus grande : seule la photo est gardée
  expect(readPhoto(new Uint8Array([9, ...jpeg, 9]).subarray(1, 5))?.size).toBe(4);
});

it('refuses everything else', () => {
  const heavy = new Uint8Array(PHOTO_MAX_BYTES + 1);
  heavy.set(jpeg);
  for (const data of [null, 'photo', {}, new Uint8Array(0), new Uint8Array([0x89, 0x50, 0x4e]), heavy]) expect(readPhoto(data)).toBeNull();
});
