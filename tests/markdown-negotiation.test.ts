/**
 * Run: npx tsx --test tests/markdown-negotiation.test.ts
 * No network and no Cloudflare runtime: ASSETS is a fake.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import worker, { wantsMarkdown } from '../worker/index.ts';

const env = {
  ASSETS: {
    async fetch(request: Request) {
      const md = new URL(request.url).pathname === '/llms.txt';
      return new Response(request.method === 'HEAD' ? null : md ? '# Etiquetteness' : '<!doctype html>', {
        headers: { 'Content-Type': md ? 'text/plain; charset=utf-8' : 'text/html', 'X-Frame-Options': 'DENY' },
      });
    },
  },
};

const get = (accept?: string, method = 'GET') =>
  worker.fetch(new Request('https://etiquetteness.com/', { method, headers: accept ? { Accept: accept } : {} }), env);

describe('markdown negotiation', () => {
  it('picks Markdown only when named and not ranked below HTML', () => {
    assert.equal(wantsMarkdown('text/markdown'), true);
    assert.equal(wantsMarkdown('text/markdown, text/html;q=0.9'), true);
    assert.equal(wantsMarkdown('text/html, text/markdown;q=0.5'), false);
    assert.equal(wantsMarkdown('text/markdown;q=0'), false);
    assert.equal(wantsMarkdown('text/html,application/xhtml+xml,*/*;q=0.8'), false);
    assert.equal(wantsMarkdown('*/*'), false);
    assert.equal(wantsMarkdown(null), false);
  });

  it('serves a Markdown body with its type and Vary, keeping asset headers', async () => {
    const res = await get('text/markdown');
    assert.equal(res.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
    assert.equal(res.headers.get('Vary'), 'Accept');
    assert.equal(res.headers.get('X-Frame-Options'), 'DENY');
    assert.equal(await res.text(), '# Etiquetteness');
  });

  it('keeps HTML for browsers, also with Vary', async () => {
    for (const accept of ['text/html', undefined]) {
      const res = await get(accept);
      assert.equal(res.headers.get('Content-Type'), 'text/html');
      assert.equal(res.headers.get('Vary'), 'Accept');
      assert.equal(await res.text(), '<!doctype html>');
    }
  });

  it('answers HEAD with the Markdown headers', async () => {
    const res = await get('text/markdown', 'HEAD');
    assert.equal(res.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
  });
});
