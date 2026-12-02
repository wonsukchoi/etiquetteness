// IndexNow helpers (https://www.indexnow.org/documentation). Pure functions plus one ping call, so
// tests never touch the network. The key is public by design: IndexNow requires it to be served at
// the site root, so it lives in the repo and needs no secret.
export const SITE = 'https://etiquetteness.com';
export const HOST = 'etiquetteness.com';
export const INDEXNOW_KEY = '4dca02b83a63da159b5418ca5886bf66';
export const KEY_LOCATION = `${SITE}/${INDEXNOW_KEY}.txt`;
export const ENDPOINT = 'https://api.indexnow.org/indexnow';
export const MAX_URLS = 10000;

/** Parses <url><loc>..</loc><lastmod>..</lastmod></url> pairs out of a sitemap-0.xml body. */
export function parseSitemap(xml: string): { loc: string; lastmod?: string }[] {
  const out: { loc: string; lastmod?: string }[] = [];
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = m[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/)?.[1];
    if (!loc) continue;
    out.push({ loc, lastmod: m[1].match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/)?.[1] });
  }
  return out;
}

/** Only this site's URLs, deduped, capped. Anything else is dropped (IndexNow rejects foreign hosts). */
export function ownUrls(urls: string[]): string[] {
  const seen = new Set<string>();
  for (const raw of urls) {
    try {
      const u = new URL(raw);
      if (u.protocol === 'https:' && u.hostname === HOST) seen.add(u.href);
    } catch {
      // not a URL, skip
    }
  }
  return [...seen].slice(0, MAX_URLS);
}

/** URLs whose lastmod is within `windowDays` of `now`: the pages a deploy just added or changed. */
export function recentUrls(entries: { loc: string; lastmod?: string }[], now: Date, windowDays: number): string[] {
  const cutoff = now.getTime() - windowDays * 86_400_000;
  return ownUrls(
    entries
      .filter((e) => {
        const t = e.lastmod ? Date.parse(e.lastmod) : NaN;
        return Number.isFinite(t) && t >= cutoff;
      })
      .map((e) => e.loc),
  );
}

/** Sends one batch. Never throws: returns the HTTP status, or 0 on a network error. */
export async function ping(urlList: string[], fetchImpl: typeof fetch = fetch): Promise<number> {
  try {
    const res = await fetchImpl(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: INDEXNOW_KEY, keyLocation: KEY_LOCATION, urlList }),
      signal: AbortSignal.timeout(10_000),
    });
    return res.status;
  } catch (err) {
    console.warn(`IndexNow ping failed: ${err instanceof Error ? err.message : String(err)}`);
    return 0;
  }
}
