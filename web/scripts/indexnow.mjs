import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const KEY_FILE = /^([0-9a-f]{32})\.txt$/;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

export function findKey(files) {
  const keys = files.map((file) => file.match(KEY_FILE)?.[1]).filter(Boolean);
  if (keys.length !== 1) throw new Error(`Expected one IndexNow key file, found ${keys.length}`);
  return keys[0];
}

export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
}

export function submission(siteUrl, key, urls) {
  const site = new URL(siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`);
  return { host: site.host, key, keyLocation: new URL(`${key}.txt`, site).href, urlList: urls };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const siteUrl = process.argv[2];
  if (!siteUrl) throw new Error('Usage: node scripts/indexnow.mjs <site URL>');
  const key = findKey(readdirSync(new URL('../public', import.meta.url)));
  const sitemap = await fetch(new URL('sitemap.xml', submission(siteUrl, key, []).keyLocation));
  if (!sitemap.ok) throw new Error(`Sitemap answered ${sitemap.status}`);
  const body = submission(siteUrl, key, sitemapUrls(await sitemap.text()));
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`IndexNow answered ${response.status}: ${await response.text()}`);
  console.log(`IndexNow accepted ${body.urlList.length} URLs (${response.status})`);
}
