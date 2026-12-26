import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The script in index.html, run against a stand-in page.
const code = readFileSync('index.html', 'utf8').match(/<script>([\s\S]*?)<\/script>/)![1];
const origin = 'https://church.test';

type Handler = (event: { target?: unknown }) => void;
const styles = (rules: number) => ({ tagName: 'LINK', rel: 'stylesheet', href: `${origin}/assets/index-old.css`, sheet: { cssRules: { length: rules } } });
const openPage = (storage: Map<string, string>, script: string, contentType = 'text/javascript') => {
  const handlers: Record<string, Handler> = {};
  const reload = vi.fn();
  const page = {
    addEventListener: (type: string, handler: Handler) => (handlers[type] = handler),
    document: {
      querySelector: () => ({ src: script }),
      addEventListener: (type: string, handler: Handler) => (handlers[type] = handler),
    },
    location: { origin, reload },
    sessionStorage: { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => storage.set(k, v) },
    fetch: async () => {
      if (contentType === 'offline') throw new Error('offline');
      return { headers: { get: () => contentType } };
    },
  };
  new Function(...Object.keys(page), code)(...Object.values(page));
  return {
    reload,
    fail: (tagName: string, src: string) => handlers.error({ target: { tagName, src } }),
    loadStyles: (rules: number) => handlers.load({ target: styles(rules) }),
    failLater: () => handlers['vite:preloadError']({}),
  };
};
const old = `${origin}/assets/index-old.js`;

describe('reloading after an update', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('comes before the app in the page', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html.indexOf('<script>')).toBeLessThan(html.indexOf('<script type="module"'));
  });

  it('reloads once when the script is gone, and never in a loop', async () => {
    const storage = new Map<string, string>();
    const first = openPage(storage, old);
    first.fail('SCRIPT', old);
    first.fail('LINK', `${origin}/assets/index-old.css`);
    await vi.runAllTimersAsync();
    expect(first.reload).toHaveBeenCalledTimes(1);

    const second = openPage(storage, old);
    second.fail('LINK', `${origin}/assets/index-old.css`);
    second.fail('SCRIPT', old);
    await vi.runAllTimersAsync();
    expect(second.reload).not.toHaveBeenCalled();

    // A later update in the same visit gets its own reload.
    const later = openPage(storage, `${origin}/assets/index-newer.js`);
    later.fail('SCRIPT', `${origin}/assets/index-newer.js`);
    await vi.runAllTimersAsync();
    expect(later.reload).toHaveBeenCalledTimes(1);
  });

  it('reloads once when only the styles are gone', async () => {
    const storage = new Map<string, string>();
    for (const [rules, times] of [[12, 0], [0, 1], [0, 0]]) {
      const page = openPage(storage, old);
      page.loadStyles(rules);
      await vi.runAllTimersAsync();
      expect(page.reload).toHaveBeenCalledTimes(times);
    }
  });

  it('ignores photos and scripts from elsewhere', async () => {
    const page = openPage(new Map(), old);
    page.fail('IMG', `${origin}/assets/photo.png`);
    page.fail('SCRIPT', 'https://elsewhere.test/assets/x.js');
    await vi.runAllTimersAsync();
    expect(page.reload).not.toHaveBeenCalled();
  });

  it.each([['text/html', 1], ['text/javascript', 0], ['offline', 0]])('a missing later part, with the app now answering %s, reloads %i times', async (type, times) => {
    const page = openPage(new Map(), old, type);
    page.failLater();
    await vi.runAllTimersAsync();
    expect(page.reload).toHaveBeenCalledTimes(times);
  });
});
