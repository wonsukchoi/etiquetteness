// Markdown content negotiation for the home page. wrangler.jsonc sends only "/" here
// (assets.run_worker_first); every other URL is served straight from static assets.
// The Markdown is the generated /llms.txt, so there is no second copy to keep in step.
//
// Cloudflare's cache may ignore Vary. That is safe here: the Worker runs before the
// cache on every request to "/", and the two bodies are two different assets.

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** The q value of an exact media type in an Accept header; 0 when it is not listed. */
function quality(accept: string, type: string): number {
  for (const part of accept.split(',')) {
    const [name, ...params] = part.split(';').map((s) => s.trim().toLowerCase());
    if (name !== type) continue;
    const q = params.find((p) => p.startsWith('q='));
    return q ? Number(q.slice(2)) || 0 : 1;
  }
  return 0;
}

/** Markdown only when asked for by name and not ranked below HTML. A wildcard Accept gets HTML. */
export function wantsMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  const markdown = quality(accept, 'text/markdown');
  return markdown > 0 && markdown >= quality(accept, 'text/html');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const markdown =
      url.pathname === '/' &&
      (request.method === 'GET' || request.method === 'HEAD') &&
      wantsMarkdown(request.headers.get('Accept'));

    const asset = await env.ASSETS.fetch(markdown ? new Request(new URL('/llms.txt', url), request) : request);

    // Copy: headers on an asset response are immutable.
    const response = new Response(asset.body, asset);
    response.headers.append('Vary', 'Accept');
    if (markdown && asset.status === 200) response.headers.set('Content-Type', 'text/markdown; charset=utf-8');
    return response;
  },
};
