// CPU asset generator: builds public/og-image.jpg (1200x630) from site.config.json and an optional photo.
// Usage: node scripts/make-og.mjs [path/to/background-image]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const out = path.join(ROOT, 'public', 'og-image.jpg');
const bg = process.argv[2] ? path.resolve(process.cwd(), process.argv[2]) : null;
const tmp = mkdtempSync(path.join(os.tmpdir(), 'og-'));

const magick = (args) => execFileSync('convert', args, { stdio: 'pipe' });
const fontCandidates = [
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
  '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
  '/Library/Fonts/Arial Bold.ttf',
];
const fontBold = fontCandidates.find((f) => existsSync(f));
const fontRegular = fontBold ? fontBold.replace('-Bold', '') : undefined;
const fontArgs = (font) => (font ? ['-font', font] : []);

try {
  const base = path.join(tmp, 'base.png');
  if (bg && existsSync(bg)) {
    magick([bg, '-resize', '1200x630^', '-gravity', 'center', '-extent', '1200x630', base]);
    const grad = path.join(tmp, 'grad.png');
    magick(['-size', '630x1200', "gradient:rgba(7,7,8,0.97)-rgba(7,7,8,0.10)", '-rotate', '90', grad]);
    magick([base, grad, '-composite', base]);
  } else {
    magick(['-size', '1200x630', "gradient:#17171b-#070708", base]);
  }

  const name = String(config.name ?? 'Bedrijf').toUpperCase();
  const tagline = String(config.tagline ?? '');
  const url = String(config.url ?? '').replace(/^https?:\/\//, '');
  const contact = [config.phone, url].filter(Boolean).join('  ·  ');
  const nameSize = name.length > 22 ? 58 : 76;
  const taglineSize = tagline.length > 46 ? 34 : 44;

  const args = [
    base,
    '-fill', '#c4070c', '-draw', 'rectangle 72,66 136,72',
    ...fontArgs(fontBold), '-pointsize', '21', '-kerning', '3', '-fill', 'rgba(255,255,255,0.78)', '-annotate', '+72+112', name,
    '-kerning', '0', ...fontArgs(fontBold), '-pointsize', String(taglineSize), '-fill', '#ffffff',
  ];
  // Wrap tagline into max ~28 chars per line, max 3 lines.
  const words = tagline.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 28 && line) {
      lines.push(line);
      line = w;
    } else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) => args.push('-annotate', `+68+${235 + i * (taglineSize + 10)}`, l));
  if (contact) {
    args.push(...fontArgs(fontRegular), '-pointsize', '22', '-fill', 'rgba(255,255,255,0.66)', '-annotate', '+72+575', contact);
  }
  args.push('-quality', '86', out);
  magick(args);
  console.log(`og-image written: ${out}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
