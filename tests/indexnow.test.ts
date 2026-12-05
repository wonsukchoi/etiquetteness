/**
 * Run: npx tsx --test tests/indexnow.test.ts
 * No network: ping() gets a fake fetch.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readFileSync } from 'node:fs';

import { INDEXNOW_KEY, ownUrls, parseSitemap, ping, recentUrls } from '../scripts/lib-indexnow.ts';

const xml = `<urlset>
<url><loc>https://etiquetteness.com/</loc><lastmod>2026-11-29T00:00:00.000Z</lastmod></url>
<url><loc>https://etiquetteness.com/about/</loc><lastmod>2026-11-01T00:00:00.000Z</lastmod></url>
<url><loc>https://evil.example/x/</loc><lastmod>2026-11-29T00:00:00.000Z</lastmod></url>
<url><loc>https://etiquetteness.com/nolastmod/</loc></url></urlset>`;

describe('indexnow', () => {
  it('key file content matches the key', () => {
    assert.equal(readFileSync(new URL(`../public/${INDEXNOW_KEY}.txt`, import.meta.url), 'utf8'), INDEXNOW_KEY);
  });
  it('parses sitemap entries', () => assert.equal(parseSitemap(xml).length, 4));
  it('selects only recent own-host URLs', () => {
    const got = recentUrls(parseSitemap(xml), new Date('2026-12-01T00:00:00Z'), 3);
    assert.deepEqual(got, ['https://etiquetteness.com/']);
  });
  it('drops foreign hosts, junk and duplicates', () => {
    assert.deepEqual(ownUrls(['https://etiquetteness.com/a/', 'https://etiquetteness.com/a/', 'http://etiquetteness.com/b/', 'nope', 'https://x.com/']), ['https://etiquetteness.com/a/']);
  });
  it('ping posts the right body and returns status', async () => {
    let body: any;
    const f = (async (_u: string, init: any) => ((body = JSON.parse(init.body)), new Response(null, { status: 202 }))) as unknown as typeof fetch;
    assert.equal(await ping(['https://etiquetteness.com/'], f), 202);
    assert.equal(body.host, 'etiquetteness.com');
    assert.equal(body.keyLocation, `https://etiquetteness.com/${INDEXNOW_KEY}.txt`);
  });
  it('ping never throws', async () => {
    const f = (async () => { throw new Error('down'); }) as unknown as typeof fetch;
    assert.equal(await ping(['https://etiquetteness.com/'], f), 0);
  });
});
