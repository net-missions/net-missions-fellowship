import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import worker from '../../worker/index';

const html = readFileSync('index.html', 'utf8');
const assets = (body: string, type: string) => ({
  ASSETS: { fetch: async () => new Response(body, { headers: { 'content-type': type, etag: '"abc"' } }) },
});
const get = async (url: string, body = html, type = 'text/html; charset=utf-8') => {
  const response = await worker.fetch(new Request(url), assets(body, type));
  return { response, text: await response.text() };
};
const meta = (text: string, key: string) => text.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1];

describe('link previews', () => {
  it.each(['admin', 'finance', 'discipleship'])('%s has its own title, text and picture', async (sub) => {
    const name = sub[0].toUpperCase() + sub.slice(1);
    const { text, response } = await get(`https://${sub}.netmissionsfellowship.com/`);
    expect(text).toContain(`<title>${name} | Net Missions Fellowship</title>`);
    expect(meta(text, 'og:title')).toBe(`${name} | Net Missions Fellowship`);
    expect(meta(text, 'og:description')).toMatch(/being built/);
    expect(meta(text, 'description')).toMatch(/being built/);
    expect(meta(text, 'og:image')).toBe(`https://${sub}.netmissionsfellowship.com/share-${sub}.jpg`);
    expect(meta(text, 'og:image:alt')).toContain(name);
    expect(meta(text, 'robots')).toBe('noindex');
    expect(response.headers.get('etag')).toBeNull();
    expect(readFileSync(`public/share-${sub}.jpg`).length).toBeGreaterThan(10000);
  });

  it('leaves the church website as it is', async () => {
    const { text } = await get('https://netmissionsfellowship.com/');
    expect(text).toBe(html);
    expect(meta(text, 'og:image')).toBe('https://netmissionsfellowship.com/share.jpg?v=2');
  });

  it('does not touch files that are not pages', async () => {
    const { text } = await get('https://finance.netmissionsfellowship.com/robots.txt', '<title>x</title>', 'text/plain');
    expect(text).toBe('<title>x</title>');
  });
});
