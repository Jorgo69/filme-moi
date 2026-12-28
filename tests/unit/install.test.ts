/**
 * @ Author: Ibra Le Jorgo
 * @ Email: 99897800+Jorgo69@users.noreply.github.com
 * @ Create Time: Lundi 28 Décembre 2026 20:05
 * @ Description: Vérifie l'installation et l'ouverture sans internet
 */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';
import { workerCode } from '../../build/offline';
import { registerWorker } from '../../src/pwa/registerWorker';
import { useInstall } from '../../src/pwa/useInstall';

const SITE = 'https://site.test/filme-moi/';
const SOURCE = readFileSync('build/sw.js', 'utf8');
const PAGE = new Response('page');
const ASSET = new Response('asset');

/** Donne à navigator une propriété que le faux navigateur n'a pas. */
function setNavigator(name: string, value: unknown): void {
  Object.defineProperty(navigator, name, { value, configurable: true });
}
afterEach(() => {
  Reflect.deleteProperty(navigator, 'standalone');
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

describe('useInstall', () => {
  const start = () => {
    const scope = effectScope();
    return { scope, ...scope.run(() => useInstall())! };
  };
  const offer = (prompt = vi.fn(async () => {})) => Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt });

  it('offers nothing until the browser allows it', () => {
    expect(start().way.value).toBe('none');
  });

  it('shows our button, and uses the request only once', async () => {
    const { way, install } = start();
    const event = offer();
    window.dispatchEvent(event);
    expect([way.value, event.defaultPrevented]).toEqual(['button', true]);
    await install();
    await install();
    expect([way.value, event.prompt.mock.calls.length]).toEqual(['none', 1]);
  });

  it('survives a refused request', async () => {
    const { install } = start();
    window.dispatchEvent(offer(vi.fn(async () => Promise.reject(new Error('no')))));
    await expect(install()).resolves.toBeUndefined();
  });

  it('hides once installed, and stops listening with the page', () => {
    const { way, scope } = start();
    window.dispatchEvent(offer());
    window.dispatchEvent(new Event('appinstalled'));
    expect(way.value).toBe('none');
    scope.stop();
    window.dispatchEvent(offer());
    expect(way.value).toBe('none');
  });

  it('explains the iPhone way, but not inside the installed app', () => {
    setNavigator('standalone', false);
    expect(start().way.value).toBe('share');
    setNavigator('standalone', true);
    expect(start().way.value).toBe('none');
  });
});

describe('registerWorker', () => {
  it('registers next to the page, and accepts a refusal', async () => {
    const register = vi.fn(async () => {});
    setNavigator('serviceWorker', { register });
    expect(await registerWorker()).toBe(true);
    expect(register).toHaveBeenCalledWith('./sw.js');
    register.mockRejectedValue(new Error('private mode'));
    expect(await registerWorker()).toBe(false);
  });

  it('does nothing without support', async () => {
    expect(await registerWorker()).toBe(false);
  });
});

/** Lance sw.js avec un faux navigateur. */
function worker(names: string[] = []) {
  const handlers: Record<string, (event: object) => void> = {};
  const cache = {
    addAll: vi.fn(async (_requests: { url: string; cache: string }[]) => {}),
    match: vi.fn(async (key: string | { url: string }) => (key === './' ? PAGE : ASSET)),
    put: vi.fn(),
  };
  const caches = { open: vi.fn(async (_name: string) => cache), keys: async () => names, delete: vi.fn(async (_name: string) => true) };
  const self = {
    location: { href: `${SITE}sw.js` },
    skipWaiting: vi.fn(async () => {}),
    addEventListener: (type: string, run: (event: object) => void) => (handlers[type] = run),
  };
  const fetch = vi.fn(async (_request: object) => new Response('network'));
  const Request = class {
    constructor(readonly url: string, readonly options: object) {}
  };
  const code = workerCode('<html>', ['assets/a.js'], SOURCE);
  new Function('self', 'caches', 'fetch', 'Request', code)(self, caches, fetch, Request);

  /** Envoie un évènement et attend la fin du travail demandé. */
  async function fire(type: string, event: object = {}): Promise<unknown> {
    let work: unknown;
    const take = (promise: unknown): void => void (work = promise);
    handlers[type]!({ ...event, waitUntil: take, respondWith: take });
    return work;
  }
  const load = (path: string, mode = 'no-cors') => fire('fetch', { request: { url: SITE + path, mode } });
  return { cache, caches, self, fetch, fire, load };
}

describe('sw.js', () => {
  it('stores fresh copies, then takes over', async () => {
    const { cache, self, fire } = worker();
    await fire('install');
    expect(cache.addAll.mock.calls[0]![0]).toEqual([
      { url: './', options: { cache: 'reload' } },
      { url: './assets/a.js', options: { cache: 'reload' } },
    ]);
    expect(self.skipWaiting).toHaveBeenCalledOnce();
  });

  it('erases only its own old copies', async () => {
    const { caches, fire } = worker(['filme-moi-old', 'portfolio-1']);
    await fire('activate');
    expect(caches.delete.mock.calls).toEqual([['filme-moi-old']]);
  });

  it('opens the newest page, or the copy without internet', async () => {
    const { fetch, load } = worker();
    expect(await ((await load('#/t/room.secret', 'navigate')) as Response).text()).toBe('network');
    fetch.mockRejectedValue(new TypeError('offline'));
    expect(await load('#/t/room.secret', 'navigate')).toBe(PAGE);
  });

  it('never keeps the address, which can hold the secret', async () => {
    const { cache, load } = worker();
    await load('#/t/room.secret', 'navigate');
    expect(cache.put).not.toHaveBeenCalled();
    expect(JSON.stringify(cache.match.mock.calls)).not.toContain('secret');
  });

  it('gives its own files from the copy and leaves the rest alone', async () => {
    const { load } = worker();
    expect(await load('assets/a.js')).toBe(ASSET);
    expect(await load('icon-192.png')).toBeUndefined();
  });
});

describe('workerCode', () => {
  const version = (...args: Parameters<typeof workerCode>) => /VERSION = "(\w+)"/.exec(workerCode(...args))![1];

  it('changes its number only when the site changes', () => {
    expect(version('a', ['x.js', 'y.js'], '')).toBe(version('a', ['y.js', 'x.js'], ''));
    expect(version('b', ['x.js'], '')).not.toBe(version('a', ['x.js'], ''));
    expect(version('a', ['z.js'], '')).not.toBe(version('a', ['x.js'], ''));
  });
});
