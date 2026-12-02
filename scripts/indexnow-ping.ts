// Pings IndexNow with the pages a deploy just added or changed. Run only by
// .github/workflows/indexnow.yml after a production deploy; never part of `npm run build`.
// Reads the LIVE sitemap, so it sees exactly what was deployed.
//   npx tsx scripts/indexnow-ping.ts [--days N] [--dry-run]
// Always exits 0: IndexNow being down must not fail anything.
import { SITE, ping, parseSitemap, recentUrls } from './lib-indexnow.ts';

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const d = args.indexOf('--days');
  const days = d >= 0 ? Number(args[d + 1]) : 2;

  const res = await fetch(`${SITE}/sitemap-0.xml`, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) {
    console.warn(`IndexNow: live sitemap returned ${res.status}, nothing sent`);
    return;
  }
  const urls = recentUrls(parseSitemap(await res.text()), new Date(), days);
  if (urls.length === 0) {
    console.log(`IndexNow: no sitemap URL changed in the last ${days} days, nothing sent`);
    return;
  }
  console.log(`IndexNow: ${urls.length} URL(s)\n${urls.join('\n')}`);
  if (dryRun) return;
  const status = await ping(urls);
  console.log(`IndexNow: status ${status} (200 or 202 is success)`);
}

main().catch((err) => console.warn(`IndexNow: ${err}`));
