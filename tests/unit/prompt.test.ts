/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 17:25
 * @ Description: Vérifie le texte à lire : partage, conflits et défilement
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import { type Message, parseMessage, PROMPT_MAX } from '../../src/link/messages';
import { usePrompt } from '../../src/pages/usePrompt';
import { scrollSpeed, usePromptScroll } from '../../src/pages/usePromptScroll';

type PromptMessage = Extract<Message, { type: 'prompt' }>;

/** Relie deux textes comme le ferait la vraie liaison, avec la même vérification. */
function pair() {
  const wire = { open: true };
  const pass = (to: () => ReturnType<typeof usePrompt>) => (message: Message) => {
    const checked = parseMessage(JSON.parse(JSON.stringify(message)));
    expect(checked).not.toBeNull();
    if (wire.open) to().receive(checked as PromptMessage);
  };
  const source: ReturnType<typeof usePrompt> = usePrompt('source', pass(() => viewer));
  const viewer: ReturnType<typeof usePrompt> = usePrompt('viewer', pass(() => source));
  return { source, viewer, wire };
}

describe('usePrompt', () => {
  it('shares the text and every setting, from both sides', () => {
    const { source, viewer } = pair();
    viewer.update({ text: 'Bonjour' });
    expect([source.prompt.value.text, source.shown.value, viewer.shown.value]).toEqual(['Bonjour', true, false]);
    source.toggle();
    source.update({ speed: 200 });
    expect(viewer.prompt.value).toEqual(source.prompt.value);
    expect(viewer.prompt.value).toMatchObject({ running: true, speed: 200 });
    viewer.restart();
    expect(source.prompt.value).toMatchObject({ running: false, restarts: 1 });
  });

  it('names the place from each point of view', () => {
    const { source, viewer } = pair();
    viewer.update({ text: 'a' });
    viewer.setWhere('here');
    expect([viewer.where.value, source.where.value, viewer.shown.value, source.shown.value]).toEqual(['here', 'there', true, false]);
    source.setWhere('both');
    expect([viewer.shown.value, source.shown.value]).toEqual([true, true]);
    source.setWhere('none');
    expect([viewer.shown.value, source.shown.value]).toEqual([false, false]);
    viewer.setWhere('there');
    expect(source.where.value).toBe('here');
  });

  it('gives the text back to a device that comes back empty', () => {
    const { source, viewer, wire } = pair();
    wire.open = false;
    viewer.update({ text: 'gardé' });
    wire.open = true;
    source.sync();
    expect(viewer.prompt.value.text).toBe('gardé');
    viewer.sync();
    expect(source.prompt.value.text).toBe('gardé');
  });

  it('ends the same on both sides after a change at the same moment', () => {
    const { source, viewer, wire } = pair();
    wire.open = false;
    viewer.update({ text: 'ordi' });
    source.update({ text: 'téléphone' });
    wire.open = true;
    source.sync();
    viewer.sync();
    expect([source.prompt.value.text, viewer.prompt.value.text]).toEqual(['ordi', 'ordi']);
  });

  it('refuses a text that is too long or a mad speed', () => {
    const good = { type: 'prompt', text: 'a', place: 'both', running: false, speed: 130, size: 32, restarts: 0, version: 1 };
    expect(parseMessage(good)).toEqual(good);
    for (const bad of [{ text: 'a'.repeat(PROMPT_MAX + 1) }, { speed: 9999 }, { size: 0 }, { place: 'moon' }, { version: -1 }]) {
      expect(parseMessage({ ...good, ...bad })).toBeNull();
    }
  });
});

describe('scroll', () => {
  let frames: FrameRequestCallback[] = [];
  let now = 0;
  beforeEach(() => {
    [frames, now] = [[], 0];
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => frames.push(run));
    vi.stubGlobal('cancelAnimationFrame', () => (frames = []));
    vi.spyOn(performance, 'now').mockImplementation(() => now);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  /** Fait passer du temps, image par image. */
  function play(seconds: number): void {
    for (let count = 0; count < seconds * 20; count += 1) {
      now += 50;
      for (const run of frames.splice(0)) run(now);
    }
  }

  it('follows the reading speed', () => {
    // 100 mots sur 1000 px, à 60 mots par minute : 10 px par seconde
    expect(scrollSpeed('mot '.repeat(100), 1000, 60)).toBe(10);
    expect(scrollSpeed('   ', 1000, 60)).toBe(0);
  });

  it('scrolls, pauses, follows the finger, stops at the end and restarts', async () => {
    const box = { scrollTop: 0, scrollHeight: 1200, clientHeight: 200 };
    const [running, restarts] = [ref(false), ref(0)];
    const scope = effectScope();
    scope.run(() =>
      usePromptScroll({
        box: ref(box) as never,
        content: ref({ offsetHeight: 1000 }) as never,
        text: () => 'mot '.repeat(100),
        speed: () => 60,
        running: () => running.value,
        restarts: () => restarts.value,
      }),
    );
    play(1);
    expect(box.scrollTop).toBe(0);
    running.value = true;
    await nextTick();
    play(2);
    expect(box.scrollTop).toBeCloseTo(20);
    box.scrollTop = 500;
    play(1);
    expect(box.scrollTop).toBeCloseTo(510);

    running.value = false;
    await nextTick();
    play(1);
    expect(box.scrollTop).toBeCloseTo(510);
    restarts.value += 1;
    await nextTick();
    expect(box.scrollTop).toBe(0);

    box.scrollTop = 1000;
    running.value = true;
    await nextTick();
    // Lancé depuis la fin : on relit depuis le début
    expect(box.scrollTop).toBe(0);
    box.scrollTop = 995;
    play(2);
    expect(box.scrollTop).toBe(1000);
    scope.stop();
    expect(frames).toHaveLength(0);
  });
});
