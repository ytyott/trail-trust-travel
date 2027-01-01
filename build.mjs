/* Netlify runs this before every publish (and so can you: node build.mjs). It needs nothing installed.
   1. Copies only the website's own files into _site, so notes and settings are never served.
   2. Gives every style and script an address that changes when the file changes (/ux.js?v=3f2a91c0). Browsers can then keep
      the file for a year, and still get the new one right after an update. */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const OUT = '_site';
const ROOT = readdirSync('.').filter(f => /\.(html|css)$/.test(f));
const COPY = [...ROOT, 'ux.js', 'book.js', 'range.js', 'search.js', 'cookies.js', 'search.json', 'book.webmanifest', 'sitemap.xml', 'robots.txt', 'ads.txt', 'icon.svg', 'share.jpg', '_headers', '_redirects',
  'range', 'icons', 'journal', 'next', 'photos', 'pokhara', 'treks', '.well-known', 'crm-app'];
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
for (const f of COPY) cpSync(f, join(OUT, f), { recursive: true });

const at = f => join(OUT, f), read = f => readFileSync(at(f), 'utf8');
const stamp = f => `/${f}?v=${createHash('sha256').update(readFileSync(at(f))).digest('hex').slice(0, 8)}`;
writeFileSync(at('search.js'), read('search.js').replace("'/search.json'", `'${stamp('search.json')}'`)); // first, because it changes search.js itself
const files = [...ROOT.filter(f => f.endsWith('.css')), 'next/static/css/base.css', 'ux.js', 'book.js', 'range.js', 'search.js', 'cookies.js'], now = Object.fromEntries(files.map(f => ['/' + f, stamp(f)]));

const pages = [...ROOT.filter(f => f.endsWith('.html')), ...['treks', 'journal', 'pokhara'].flatMap(d => readdirSync(d).filter(f => f.endsWith('.html')).map(f => d + '/' + f))];
for (const p of pages) {
  const html = read(p).replace(/(<(?:link|script)\b[^>]*?\b(?:href|src)=")(\/[^"?]+\.(?:css|js))"/g, (all, tag, file) => {
    if (!now[file]) throw new Error(`${p} asks for ${file}, which is not in the list in build.mjs`);
    return `${tag}${now[file]}"`;
  });
  for (const [, u] of html.matchAll(/(?:href|src)="(\/[^"?#]+\.(?:webp|avif|png|jpg|svg|woff2|css|js|webmanifest))/g)) if (!existsSync(at(u.slice(1)))) throw new Error(`${p} asks for ${u}, which doesn't exist`);
  writeFileSync(at(p), html);
}
/* the customer list: the same, for the files next to its page (netlify/lib/crm.js decides how long they are kept) */
const list = read('crm-app/index.html').replace(/(<(?:link rel="stylesheet"|script) (?:href|src)=")([a-z]+\.(?:css|js))"/g, (all, tag, file) => `${tag}${stamp('crm-app/' + file).slice('/crm-app/'.length)}"`);
if ((list.match(/\?v=/g) || []).length !== 6) throw new Error('crm-app/index.html should load one style and five scripts');
writeFileSync(at('crm-app/index.html'), list);
writeFileSync(at('_headers'), read('_headers') + ['search.json', ...files.filter(f => !f.startsWith('next/'))].map(f => `\n/${f}\n  Cache-Control: public, max-age=31536000, immutable\n`).join(''));
console.log(`${pages.length} pages, ${files.length + 1} stamped files, ${(readdirSync(OUT, { recursive: true }).reduce((n, f) => n + (statSync(at(f)).isFile() ? statSync(at(f)).size : 0), 0) / 1048576).toFixed(1)} MB`);
