import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8788';
const failures = [];
const browser = await chromium.launch();
const consoleWatcher = (sink) => (msg) => {
  if (msg.type() === 'error' || msg.type() === 'warning') sink.push(`[${msg.type()}] ${msg.text()}`);
};

// ---------- Desktop ----------
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-US' });
  const page = await context.newPage();
  const issues = [];
  page.on('console', consoleWatcher(issues));
  page.on('pageerror', (err) => issues.push(`pageerror: ${err.message}`));
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  if (!(await page.locator('nav[aria-label="Main navigation"]').isVisible())) failures.push('desktop: main nav not visible');
  if (await page.locator('#menu-toggle').isVisible()) failures.push('desktop: mobile toggle visible');
  if ((await page.locator('nav[aria-label="Main navigation"] a').count()) < 1) failures.push('desktop: no nav links');

  const unsafe = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[target="_blank"]'))
      .filter((a) => !(a.getAttribute('rel') ?? '').includes('noopener'))
      .map((a) => a.getAttribute('href')),
  );
  if (unsafe.length) failures.push(`desktop: target=_blank without noopener: ${unsafe.join(', ')}`);

  await page.keyboard.press('Tab');
  const firstFocus = await page.evaluate(() => document.activeElement?.textContent?.trim());
  if (!firstFocus?.includes('Skip to content')) failures.push(`desktop: first Tab focused "${firstFocus}"`);
  await page.keyboard.press('Enter');
  if ((await page.evaluate(() => location.hash)) !== '#main') failures.push('desktop: skip link did not target #main');

  await page.evaluate(async () => {
    const step = Math.floor(window.innerHeight * 0.7);
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    await new Promise((r) => setTimeout(r, 900));
  });
  const lazy = await page.evaluate(() => ({
    unloaded: Array.from(document.images).filter((i) => !i.complete || i.naturalWidth === 0).length,
    images: document.images.length,
    hiddenInView: Array.from(document.querySelectorAll('.reveal')).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight && r.bottom > 0 && getComputedStyle(el).opacity === '0';
    }).length,
  }));
  if (lazy.unloaded) failures.push(`desktop: ${lazy.unloaded}/${lazy.images} images not loaded`);
  if (lazy.hiddenInView) failures.push(`desktop: ${lazy.hiddenInView} reveal elements hidden`);
  if (issues.length) failures.push(`desktop console: ${issues.join(' | ')}`);
  console.log(`desktop: images=${lazy.images} console=${issues.length}`);
  await context.close();
}

// ---------- Mobile ----------
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'en-US' });
  const page = await context.newPage();
  const issues = [];
  page.on('console', consoleWatcher(issues));
  page.on('pageerror', (err) => issues.push(`pageerror: ${err.message}`));
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  if (await page.locator('#mobile-nav').isVisible()) failures.push('mobile: menu open before toggle');
  await page.locator('#menu-toggle').click();
  if (!(await page.locator('#mobile-nav').isVisible())) failures.push('mobile: menu did not open');
  if ((await page.locator('#menu-toggle').getAttribute('aria-expanded')) !== 'true') failures.push('mobile: aria-expanded not true');

  await page.keyboard.press('Escape');
  if (await page.locator('#mobile-nav').isVisible()) failures.push('mobile: Escape did not close menu');
  if ((await page.locator('#menu-toggle').getAttribute('aria-expanded')) !== 'false') failures.push('mobile: aria-expanded not false');

  // Navigate via a mobile menu link to another route.
  const targetHref = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('#mobile-nav a'));
    return links.find((a) => {
      const href = a.getAttribute('href') ?? '';
      return href.startsWith('/') && href !== window.location.pathname && !a.href.startsWith('mailto:');
    })?.getAttribute('href');
  });
  if (targetHref) {
    await page.locator('#menu-toggle').click();
    await page.locator(`#mobile-nav a[href="${targetHref}"]`).first().click();
    await page.waitForURL((url) => url.pathname === targetHref, { timeout: 8000 }).catch(() => failures.push(`mobile: menu link ${targetHref} did not navigate`));
    if (!(await page.locator('h1').count())) failures.push(`mobile: ${targetHref} has no h1`);
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  }

  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(250);
  const headerBox = await page.locator('header.sticky').boundingBox();
  if (!headerBox || Math.abs(headerBox.y) > 2) failures.push(`mobile: header not sticky (y=${headerBox?.y})`);
  if (!(await page.evaluate(() => document.documentElement.classList.contains('js')))) failures.push('mobile: layout script did not run');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1000);
  const hiddenCount = await page.evaluate(() => Array.from(document.querySelectorAll('.reveal')).filter((el) => getComputedStyle(el).opacity === '0').length);
  if (hiddenCount) failures.push(`mobile: ${hiddenCount} reveal elements stayed hidden`);
  if (issues.length) failures.push(`mobile console: ${issues.join(' | ')}`);
  console.log(`mobile: headerY=${headerBox?.y} menuLink=${targetHref ?? 'n/a'} console=${issues.length}`);
  await context.close();
}

// ---------- Reduced motion ----------
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const hidden = await page.evaluate(() => Array.from(document.querySelectorAll('.reveal')).filter((el) => getComputedStyle(el).opacity === '0').length);
  if (hidden) failures.push(`reduced-motion: ${hidden} reveal elements hidden`);
  console.log(`reduced-motion: hiddenReveals=${hidden}`);
  await context.close();
}

// ---------- JavaScript disabled ----------
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  const hidden = await page.evaluate(() => Array.from(document.querySelectorAll('.reveal')).filter((el) => getComputedStyle(el).opacity === '0').length);
  if (hidden) failures.push(`no-js: ${hidden} reveal elements hidden without JavaScript`);
  if (!(await page.locator('h1').count())) failures.push('no-js: h1 missing');
  console.log(`no-js: hiddenReveals=${hidden}`);
  await context.close();
}

await browser.close();
console.log(`\nInteraction failures: ${failures.length}`);
for (const failure of failures) console.log('  -', failure);
process.exitCode = failures.length ? 1 : 0;
