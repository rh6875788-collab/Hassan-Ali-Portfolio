// Static Vercel build: copy the original site, changing only deployment-specific SEO URLs.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const out = path.join(root, 'dist');
const oldOrigin = 'https://about-hassan-ali.netlify.app';
const domain = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (!domain) throw new Error('Enable Vercel system environment variables or set SITE_URL to your production domain.');
const url = new URL(domain.includes('://') ? domain : `https://${domain}`);
if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('SITE_URL must be an HTTPS production origin.');
const origin = url.origin;
if (origin === oldOrigin) throw new Error('The production origin must be the new Vercel domain.');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
let pages = 0;
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const name = entry.name;
  const src = path.join(root, name);
  const dest = path.join(out, name);
  if (/\.html$/i.test(name) || name === 'sitemap.xml' || name === 'robots.txt') {
    const original = fs.readFileSync(src, 'utf8');
    fs.writeFileSync(dest, original.split(oldOrigin).join(origin));
    if (/\.html$/i.test(name)) pages++;
  } else if (/\.(css|js|ico|png|webp|svg|jpg|jpeg|pdf|woff2?)$/i.test(name) || name.startsWith('google') && name.endsWith('.txt')) {
    fs.copyFileSync(src, dest);
  }
}
for (const required of ['index.html', 'robots.txt', 'sitemap.xml', 'style.css', 'rh-core.js', 'rh-webgl.js']) {
  if (!fs.existsSync(path.join(out, required))) throw new Error(`Missing required file: ${required}`);
}
const sitemap = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const page = new URL(match[1]);
  if (page.origin !== origin) throw new Error(`Unexpected sitemap origin: ${page.origin}`);
  const rel = page.pathname === '/' ? 'index.html' : decodeURIComponent(page.pathname.slice(1));
  if (!fs.existsSync(path.join(out, rel))) throw new Error(`Sitemap page missing: ${rel}`);
}
console.log(`Built ${pages} HTML pages for ${origin}; assets and scripts copied unchanged.`);
