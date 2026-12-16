// CPU audit: crawls internal links, checks redirects from public/_redirects, security headers and inline scripts/styles.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(path.join(ROOT, 'site.config.json'), 'utf8'));
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8788';
const pages = (config.routes?.length ? config.routes : [{ path: '/', slug: 'home' }]).map((r) => r.path);
const failures = [];
const seen = new Map();

for (const pagePath of pages) {
  const res = await fetch(new URL(pagePath, BASE));
  if (res.status !== 200) {
    failures.push(`${pagePath} -> ${res.status}`);
    continue;
  }
  const html = await res.text();
  const refs = new Set();
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) refs.add(m[1]);
  for (const ref of refs) {
    if (seen.has(ref)) continue;
    const r = await fetch(new URL(ref, BASE), { redirect: 'follow' });
    seen.set(ref, r.status);
    if (r.status >= 400) failures.push(`${pagePath} references ${ref} -> ${r.status}`);
  }
  console.log(`${pagePath.padEnd(34)} 200 (${refs.size} refs)`);
}

// Redirects declared in public/_redirects.
let redirects = [];
try {
  const raw = await readFile(path.join(ROOT, 'public/_redirects'), 'utf8');
  redirects = raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/))
    .filter((parts) => parts.length >= 2 && (!parts[2] || parts[2] === '301' || parts[2] === '302'));
} catch {}
if (redirects.length) {
  console.log('\nRedirects:');
  for (const [from, to, code = '302'] of redirects) {
    const r = await fetch(new URL(from, BASE), { redirect: 'manual' });
    const location = r.headers.get('location') ?? '';
    const absolute = new URL(to, BASE).toString();
    const ok = Number(code) === r.status && (location === to || location === absolute);
    console.log(`  ${ok ? 'OK  ' : 'FAIL'} ${from} -> ${r.status} ${location}`);
    if (!ok) failures.push(`Redirect ${from}: expected ${code} ${to}, got ${r.status} ${location}`);
  }
}

// Security headers must be present on the home response.
const home = await fetch(new URL('/', BASE));
const requiredHeaders = [
  'content-security-policy',
  'strict-transport-security',
  'x-content-type-options',
  'x-frame-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy',
  'cross-origin-resource-policy',
];
const missing = requiredHeaders.filter((h) => !home.headers.get(h));
console.log(`\nHeaders: ${missing.length ? `MISSING ${missing.join(', ')}` : 'all present'}`);
if (missing.length) failures.push(`Missing headers: ${missing.join(', ')}`);

// Strict CSP: built HTML must not contain inline scripts/styles or style="" attributes.
const homeHtml = await home.text();
const inlineScripts = [...homeHtml.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/g)].length;
const inlineStyles = [...homeHtml.matchAll(/<style\b/g)].length;
const styleAttrs = [...homeHtml.matchAll(/\sstyle="/g)].length;
console.log(`Inline (home): scripts=${inlineScripts}, style-blocks=${inlineStyles}, style-attrs=${styleAttrs}`);
if (inlineScripts || inlineStyles || styleAttrs) failures.push('Inline script/style found - CSP will block it');

console.log(`\nFailures: ${failures.length}`);
for (const f of failures) console.log('  -', f);
process.exitCode = failures.length ? 1 : 0;
