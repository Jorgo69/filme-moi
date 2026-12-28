/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 15:08
 * @ Description: Vérifie le choix de la langue
 */
import { beforeEach, expect, it, vi } from 'vitest';
import { language, languageFor, LANGUAGES, liveLabel, setLanguage, sizeLabel, t } from '../../src/i18n';

const [fr, en] = [LANGUAGES.fr.texts, LANGUAGES.en.texts];
beforeEach(() => localStorage.clear());

it('knows the language of the browser, and speaks English to the others', () => {
  expect(['fr-BJ', 'ES', 'pt-BR', 'de', '', 'constructor'].map(languageFor)).toEqual(['fr', 'es', 'pt', 'en', 'en', 'en']);
});

it('changes every text at once, and remembers the choice', async () => {
  setLanguage('es');
  expect([t.startVideo, t.sound.none, language.value, document.documentElement.lang]).toEqual(['Filmar', 'Ninguno', 'es', 'es']);
  vi.resetModules();
  expect((await import('../../src/i18n')).language.value).toBe('es');
  // Une valeur abîmée ne doit rien casser
  localStorage.setItem('filme-moi:language', 'hack');
  vi.resetModules();
  expect((await import('../../src/i18n')).language.value).toBe('en');
});

it('leaves no text empty or forgotten in English', () => {
  /** Tous les textes d'une langue, à plat. */
  const flat = (value: unknown): string[] => (typeof value === 'string' ? [value] : Object.values(value as object).flatMap(flat));
  const model = flat(en);
  for (const { texts } of Object.values(LANGUAGES)) {
    const all = flat(texts);
    expect(all).toHaveLength(model.length);
    expect(all.every((text) => text.trim() !== '')).toBe(true);
    // Une phrase entière identique à l'anglais est un oubli
    if (texts !== en) expect(all.filter((text, index) => text === model[index] && text.length > 12)).toEqual([]);
  }
});

it('says where the sound comes from', () => {
  expect(liveLabel(fr, true, 'both')).toBe('En direct · caméra · son des deux');
  expect(liveLabel(fr, false, 'here')).toBe('En direct · son de cet appareil');
  expect(liveLabel(en, true, 'none')).toBe('Live · camera · no sound');
});

it('writes file sizes', () => {
  expect([sizeLabel(fr, 12_440_000), sizeLabel(en, 2_500)]).toEqual(['12,4 Mo', '3 KB']);
});
