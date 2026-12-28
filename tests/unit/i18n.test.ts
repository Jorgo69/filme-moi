/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Vérifie le choix de la langue
 */
import { expect, it } from 'vitest';
import { liveLabel, sizeLabel, textsFor } from '../../src/i18n';

it('speaks French to French browsers and English to the others', () => {
  expect(textsFor('fr-BJ').startVideo).toBe('Filmer');
  expect(textsFor('de').startVideo).toBe('Film');
});

it('says where the sound comes from', () => {
  const [fr, en] = [textsFor('fr'), textsFor('en')];
  expect(liveLabel(fr, true, 'both')).toBe('En direct · caméra · son des deux');
  expect(liveLabel(fr, false, 'here')).toBe('En direct · son de cet appareil');
  expect(liveLabel(en, true, 'none')).toBe('Live · camera · no sound');
});

it('writes file sizes', () => {
  expect([sizeLabel(textsFor('fr'), 12_440_000), sizeLabel(textsFor('en'), 2_500)]).toEqual(['12,4 Mo', '3 KB']);
});
