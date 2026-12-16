// CPU helper: scans src/pages/**/*.astro and writes the route list into site.config.json.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = path.join(ROOT, 'src', 'pages');
const configPath = path.join(ROOT, 'site.config.json');
const config = JSON.parse(readFileSync(configPath, 'utf8'));

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (entry.endsWith('.astro')) files.push(full);
  }
};
walk(pagesDir);

const routes = files
  .map((file) => path.relative(pagesDir, file).split(path.sep).join('/').replace(/\.astro$/, ''))
  .filter((name) => name !== '404')
  .map((name) => {
    const clean = name === 'index' ? '' : name.replace(/\/index$/, '');
    const route = clean ? `/${clean}/` : '/';
    const slug = clean ? clean.replaceAll('/', '-') : 'home';
    return { path: route, slug };
  })
  .sort((a, b) => (a.path === '/' ? -1 : b.path === '/' ? 1 : a.path.localeCompare(b.path)));

config.routes = routes;
writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
console.log(`routes: ${routes.map((r) => r.path).join(', ')}`);
