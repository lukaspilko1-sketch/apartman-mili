// QA živého (nebo lokálního) webu: Playwright testy + axe-core + SEO + odkazy + výkon.
// Použití:  npm run qa                                  (lokální server nad složkou repa, volný port)
//           BASE=https://www.apartmankorenov.cz npm run qa    (živý web)
//           OUT=cesta/vysledky.json node tests/qa.mjs
// Výstup: řádky PASS/WARN/FAIL na konzoli + JSON s výsledky (OUT, výchozí tests/qa-results.json).
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { startServer } from '../tools/serve.mjs';

const require = createRequire(import.meta.url);
const SITE = 'https://www.apartmankorenov.cz'; // kanonická doména (canonical, hreflang, sitemap, JSON-LD)
const localServer = process.env.BASE ? null : await startServer(path.resolve(import.meta.dirname, '..'));
const BASE = (process.env.BASE || localServer.url).replace(/\/$/, '');
const OUT = process.env.OUT || path.resolve(import.meta.dirname, 'qa-results.json');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const LANGS = { cs: '', pl: 'pl/', de: 'de/' };
const BOOKING = {
  cs: 'https://www.booking.com/hotel/cz/utulny-byt-v-jizerskych-horach.cs.html',
  pl: 'https://www.booking.com/hotel/cz/utulny-byt-v-jizerskych-horach.pl.html?lang=pl&soz=1&lang_changed=1',
  de: 'https://www.booking.com/hotel/cz/utulny-byt-v-jizerskych-horach.de.html?lang=de&soz=1&lang_changed=1',
};
const results = [];
const rec = (area, name, status, detail = '') => {
  results.push({ area, name, status, detail });
  console.log(`${status.padEnd(4)} [${area}] ${name}${detail ? ' – ' + detail : ''}`);
};
const check = (area, name, ok, detail = '') => rec(area, name, ok ? 'PASS' : 'FAIL', detail);
const url = (l) => `${BASE}/${LANGS[l]}`;
const site = (l) => `${SITE}/${LANGS[l]}`;

const browser = await chromium.launch();

// ------------------------------------------------------------------ 1) chování
for (const w of [390, 320]) {
  for (const l of Object.keys(LANGS)) {
    const area = `${l}@${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
    const page = await ctx.newPage();
    const consoleErrors = [], failed = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => consoleErrors.push(String(e)));
    page.on('requestfailed', (r) => failed.push(`${r.url()} (${r.failure()?.errorText})`));
    page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.url()} (${r.status()})`); });
    await page.goto(url(l), { waitUntil: 'load' });
    // projít stránku (lazy fotky, reveal)
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
      scrollTo(0, 0);
    });
    await page.waitForTimeout(400);

    check(area, 'bez chyb v konzoli', consoleErrors.length === 0, consoleErrors.join(' | '));
    check(area, 'bez neúspěšných požadavků', failed.length === 0, failed.join(' | '));
    const hs = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
    check(area, 'žádný vodorovný scroll', hs.sw <= hs.iw, `scrollWidth ${hs.sw} / viewport ${hs.iw}`);

    // mobilní menu
    const btn = page.locator('.menu-btn');
    const nav = page.locator('#nav');
    check(area, 'menu: tlačítko viditelné, aria-expanded=false', (await btn.isVisible()) && (await btn.getAttribute('aria-expanded')) === 'false');
    await btn.click();
    check(area, 'menu: po kliku aria-expanded=true a nav viditelný', (await btn.getAttribute('aria-expanded')) === 'true' && (await nav.isVisible()));
    await page.locator('#nav ul a').first().click();
    await page.waitForTimeout(150);
    check(area, 'menu: zavře se po kliku na odkaz', (await btn.getAttribute('aria-expanded')) === 'false' && !(await nav.isVisible()));
    await btn.click();
    await page.keyboard.press('Escape');
    const focusBtn = await page.evaluate(() => document.activeElement?.classList.contains('menu-btn'));
    check(area, 'menu: Esc zavře a vrátí fokus na tlačítko', (await btn.getAttribute('aria-expanded')) === 'false' && focusBtn);

    // přepínač jazyků (v menu na mobilu)
    await btn.click();
    const langHrefs = await page.$$eval('#nav .langnav a', (as) => as.map((a) => ({ lang: a.getAttribute('hreflang'), href: a.href, cur: a.getAttribute('aria-current') })));
    const expectedLangs = ['cs', 'pl', 'de'];
    check(area, 'přepínač jazyků: 3 jazyky, aktuální označen', langHrefs.length === 3 && langHrefs.filter((x) => x.cur).length === 1 && expectedLangs.every((x) => langHrefs.some((y) => y.lang === x)), JSON.stringify(langHrefs.map((x) => x.lang + (x.cur ? '*' : ''))));
    const other = l === 'cs' ? 'pl' : 'cs';
    await page.locator(`#nav .langnav a[hreflang="${other}"]`).click();
    await page.waitForLoadState('load');
    check(area, `přepínač jazyků: přechod ${l}→${other}`, (await page.evaluate(() => document.documentElement.lang)) === other && page.url().startsWith(url(other)), page.url());
    rec(area, `přepínač jazyků: cílová URL je kanonická (bez /index.html)`, page.url() === url(other) ? 'PASS' : 'WARN', page.url());
    await page.goto(url(l), { waitUntil: 'load' });

    // lightbox
    const firstBtn = page.locator('.gallery__btn').first();
    await firstBtn.scrollIntoViewIfNeeded();
    await firstBtn.click();
    const dlg = page.locator('#lightbox');
    check(area, 'lightbox: otevře se', await dlg.evaluate((d) => d.open));
    const src0 = await page.locator('#lightbox .lightbox__fig img').getAttribute('src');
    await page.keyboard.press('ArrowRight');
    const src1 = await page.locator('#lightbox .lightbox__fig img').getAttribute('src');
    await page.keyboard.press('ArrowLeft');
    const src2 = await page.locator('#lightbox .lightbox__fig img').getAttribute('src');
    check(area, 'lightbox: šipky mění fotku (vpřed i zpět)', src0 !== src1 && src2 === src0, `${src0.split('/').pop()} → ${src1.split('/').pop()} → ${src2.split('/').pop()}`);
    const altOk = (await page.locator('#lightbox .lightbox__fig img').getAttribute('alt'))?.length > 3;
    check(area, 'lightbox: fotka má alt text', altOk);
    await page.keyboard.press('Escape');
    const closed = await dlg.evaluate((d) => !d.open);
    const focusBack = await page.evaluate(() => document.activeElement?.classList.contains('gallery__btn'));
    check(area, 'lightbox: Esc zavře a fokus se vrátí na miniaturu', closed && focusBack);

    // sticky lišta
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(250);
    const stickyTop = await page.locator('.sticky-cta').evaluate((e) => e.classList.contains('is-visible'));
    await page.evaluate(() => scrollTo(0, document.querySelector('#about').offsetTop)); await page.waitForTimeout(350);
    const stickyMid = await page.locator('.sticky-cta').evaluate((e) => e.classList.contains('is-visible'));
    check(area, 'sticky lišta: skrytá v hero, viditelná po odrolování', !stickyTop && stickyMid);

    // tlačítka Rezervovat → správná Booking.com URL
    const bookLinks = await page.$$eval('a[href*="booking.com"]', (as) => as.map((a) => ({ href: a.getAttribute('href'), t: a.getAttribute('target'), rel: a.getAttribute('rel') })));
    const allOk = bookLinks.length >= 5 && bookLinks.every((b) => b.href === BOOKING[l] && b.t === '_blank' && /noopener/.test(b.rel || ''));
    check(area, 'tlačítka Rezervovat: všechna → správná URL, _blank, noopener', allOk, `${bookLinks.length}× ${BOOKING[l]}`);
    const stray = await page.$$eval('a.btn--primary', (as) => as.filter((a) => !/booking\.com/.test(a.href)).map((a) => a.href));
    check(area, 'žádné primární tlačítko nemíří jinam', stray.length === 0, stray.join(','));
    await ctx.close();
  }
}

// ------------------------------------------------------------------ 2) bez JavaScriptu
for (const w of [390, 320, 1440]) {
  for (const l of Object.keys(LANGS)) {
    const area = `${l}@${w} bez JS`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(url(l), { waitUntil: 'load' });
    const info = await page.evaluate(() => {
      const hidden = [...document.querySelectorAll('.reveal')].filter((e) => parseFloat(getComputedStyle(e).opacity) < 1).length;
      const nav = document.getElementById('nav');
      const navVisible = nav && getComputedStyle(nav).display !== 'none';
      const btn = document.querySelector('.menu-btn');
      const btnVisible = btn && getComputedStyle(btn).display !== 'none';
      const footerLang = document.querySelectorAll('.footer .lang a').length;
      const anchorsVisible = [...document.querySelectorAll('#nav a')].filter((a) => a.offsetParent !== null).length;
      return { hidden, navVisible, btnVisible, footerLang, anchorsVisible, sw: document.documentElement.scrollWidth, iw: innerWidth, h1: document.querySelectorAll('h1').length };
    });
    check(area, '.reveal nezakrývá obsah', info.hidden === 0, `${info.hidden} skrytých prvků`);
    check(area, 'bez vodorovného scrollu', info.sw <= info.iw);
    if (w >= 1200) check(area, 'navigace je dostupná', info.navVisible && info.anchorsVisible >= 6, `${info.anchorsVisible} viditelných odkazů`);
    else {
      const navOk = info.navVisible && info.anchorsVisible >= 6;
      rec(area, 'navigace je dostupná (odkazy v hlavičce)', navOk ? 'PASS' : 'FAIL', `nav viditelný: ${info.navVisible}, tlačítko Menu viditelné (bez funkce): ${info.btnVisible}, odkazů v menu: ${info.anchorsVisible}`);
    }
    check(area, 'přepínač jazyků v patičce funguje (odkazy)', info.footerLang === 3);
    await page.screenshot({ path: path.resolve(import.meta.dirname, `../screenshots/nojs-${l}-${w}.png`), fullPage: false });
    await ctx.close();
  }
}

// ------------------------------------------------------------------ 3) přístupnost (axe + ruční)
for (const w of [390, 1440]) {
  for (const l of Object.keys(LANGS)) {
    const area = `a11y ${l}@${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(url(l), { waitUntil: 'load' });
    await page.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important;transition:none!important}' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); } scrollTo(0, 0); });
    await page.waitForTimeout(300);
    await page.addScriptTag({ content: AXE });
    const ax = await page.evaluate(async () => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
    const sc = ax.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    check(area, 'axe: 0 serious/critical', sc.length === 0, sc.map((v) => `${v.id} (${v.nodes.length}×)`).join(', '));
    const minor = ax.violations.filter((v) => !['serious', 'critical'].includes(v.impact));
    if (minor.length) rec(area, 'axe: nižší závažnost', 'WARN', minor.map((v) => `${v.id}/${v.impact} (${v.nodes.length}×: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join('; ')})`).join(' | '));
    const cc = ax.passes.find((p) => p.id === 'color-contrast');
    rec(area, 'axe: kontrast (color-contrast) ověřeno', cc ? 'PASS' : 'WARN', cc ? `${cc.nodes.length} prvků OK` : 'pravidlo neproběhlo');
    if (w === 390) {
      const heads = await page.$$eval('h1,h2,h3,h4,h5,h6', (hs) => hs.map((h) => +h.tagName[1]));
      let skip = false; for (let i = 1; i < heads.length; i++) if (heads[i] - heads[i - 1] > 1) skip = true;
      check(area, 'jeden H1', heads.filter((x) => x === 1).length === 1);
      check(area, 'pořadí nadpisů bez přeskoku úrovně', !skip, heads.join(''));
      const noAlt = await page.$$eval('img', (is) => is.filter((i) => !i.hasAttribute('alt')).length);
      check(area, 'všechny <img> mají atribut alt', noAlt === 0, `${noAlt} bez alt`);
      const emptyAlt = await page.$$eval('main img', (is) => is.filter((i) => !i.alt.trim()).length);
      check(area, 'fotky v obsahu mají neprázdný alt', emptyAlt === 0, `${emptyAlt} prázdných`);
      // klávesnice: skip-link první, viditelný focus u prvních 25 prvků
      await page.keyboard.press('Tab');
      const first = await page.evaluate(() => document.activeElement?.className);
      check(area, 'klávesnice: první Tab = skip-link', first === 'skip', first);
      let bad = [];
      for (let i = 0; i < 25; i++) {
        if (await page.evaluate(() => document.activeElement === document.body)) break; // konec cyklu fokusu
        const r = await page.evaluate(() => {
          const e = document.activeElement; const s = getComputedStyle(e);
          const r = e.getBoundingClientRect();
          return { t: (e.tagName + '.' + e.className + ' ' + (e.textContent || '').trim().slice(0, 20)), ow: parseFloat(s.outlineWidth), os: s.outlineStyle, bs: s.boxShadow, vis: r.width > 0 && r.height > 0 };
        });
        if (r.vis && !(r.os !== 'none' && r.ow >= 2) && r.bs === 'none') bad.push(r.t);
        await page.keyboard.press('Tab');
      }
      check(area, 'klávesnice: viditelný focus (outline ≥ 2 px) u prvních 25 prvků', bad.length === 0, bad.join(' | '));
    }
    await ctx.close();
  }
}

// ------------------------------------------------------------------ 4) SEO a obsah (HTML z živého webu)
const htmls = {};
for (const l of Object.keys(LANGS)) htmls[l] = await (await fetch(url(l))).text();
const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const robots = await (await fetch(`${BASE}/robots.txt`)).text();
const smUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const want = Object.keys(LANGS).map((l) => site(l));
for (const l of Object.keys(LANGS)) {
  const h = htmls[l]; const area = `seo ${l}`;
  const title = h.match(/<title>([^<]*)<\/title>/)[1];
  const desc = h.match(/<meta name="description" content="([^"]*)"/)[1];
  check(area, '<title> ≤ 60 znaků', title.length <= 60 && title.length > 20, `${title.length} zn.: ${title}`);
  check(area, 'meta description ≤ 155 znaků', desc.length <= 155 && desc.length > 70, `${desc.length} zn.`);
  const canon = [...h.matchAll(/rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
  check(area, 'canonical = adresa stránky', canon.length === 1 && canon[0] === site(l), canon.join(','));
  const hl = [...h.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]}=${m[2]}`);
  check(area, 'hreflang cs, pl, de, x-default absolutní', ['cs=' + site('cs'), 'pl=' + site('pl'), 'de=' + site('de'), 'x-default=' + site('cs')].every((x) => hl.includes(x)) && hl.length === 4, hl.join(' '));
  check(area, 'bez noindex', !/noindex/i.test(h) && /content="index, follow"/.test(h));
  check(area, 'bez textu NÁVRH / TODO v HTML', !/NÁVRH|TODO/.test(h));
  let ld;
  try { ld = JSON.parse(h.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]); } catch (e) { ld = null; }
  check(area, 'JSON-LD parsuje', !!ld);
  if (ld) {
    const keys = Object.keys(ld);
    const forbidden = ['priceRange', 'aggregateRating', 'review', 'telephone', 'email', 'numberOfRooms'].filter((k) => keys.includes(k));
    check(area, 'JSON-LD: žádné neověřené údaje (cena, hodnocení, telefon, e-mail, počet pokojů)', forbidden.length === 0, forbidden.join(',') || `klíče: ${keys.join(',')}`);
    check(area, 'JSON-LD: url a PSČ', ld.url === site(l) && ld.address?.postalCode === '468 49');
  }
  check(area, 'og:image existuje a je absolutní', /property="og:image" content="https:\/\/www\.apartmankorenov\.cz\/assets\/img\/og-image\.jpg"/.test(h));
}
check('seo', 'sitemap = 3 adresy shodné s canonical/hreflang', smUrls.length === 3 && want.every((u) => smUrls.includes(u)), smUrls.join(' '));
check('seo', 'robots.txt povoluje indexaci a odkazuje na sitemap', /Allow: \//.test(robots) && !/Disallow: \/\s/.test(robots) && robots.includes(`${SITE}/sitemap.xml`));

// ------------------------------------------------------------------ 5) odkazy
const ext = new Map(); const anchorsBad = [];
for (const l of Object.keys(LANGS)) {
  const h = htmls[l];
  for (const m of h.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (/^https?:/.test(href)) { if (!ext.has(href)) ext.set(href, new Set()); ext.get(href).add(l); }
    else if (href.startsWith('#')) { if (href.length > 1 && !h.includes(`id="${href.slice(1)}"`)) anchorsBad.push(`${l}:${href}`); }
  }
}
check('odkazy', 'interní kotvy (#…) mají cíl', anchorsBad.length === 0, anchorsBad.join(','));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';
for (const [href, ls] of ext) {
  const isBooking = /booking\.com/.test(href);
  try {
    const r = await fetch(href, { redirect: 'follow', headers: { 'user-agent': UA, 'accept-language': 'cs' } });
    // Booking.com odpovídá robotům 202/403/429 (ochrana proti botům): varování, ne chyba.
    const ok = isBooking ? r.status === 200 : r.status < 400;
    const warn = !ok && isBooking && [202, 403, 429].includes(r.status);
    rec('odkazy', `${href.slice(0, 95)} [${[...ls].join(',')}]`, ok ? 'PASS' : warn ? 'WARN' : 'FAIL', `HTTP ${r.status}${isBooking && r.status === 202 ? ' (bot-challenge Booking)' : ''}`);
  } catch (e) { rec('odkazy', href, isBooking ? 'WARN' : 'FAIL', String(e.cause?.code || e.message)); }
}
for (const l of Object.keys(LANGS)) {
  const r = await fetch(url(l)); check('odkazy', `${url(l)} → 200`, r.status === 200);
}

// ------------------------------------------------------------------ 6) výkon
for (const l of Object.keys(LANGS)) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  const sizes = new Map(), urls = new Map();
  cdp.on('Network.requestWillBeSent', (e) => urls.set(e.requestId, e.request.url));
  cdp.on('Network.loadingFinished', (e) => sizes.set(e.requestId, e.encodedDataLength));
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(url(l), { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  let total = 0; const rows = [];
  for (const [id, b] of sizes) { total += b; rows.push([urls.get(id), b]); }
  const kb = Math.round(total / 1024);
  const heroReq = rows.filter(([u]) => /hero-okoli/.test(u));
  const lazyLoaded = rows.filter(([u]) => /assets\/img\//.test(u) && !/hero-okoli/.test(u)).length;
  const preload = await page.$eval('link[rel=preload][as=image]', (e) => ({ ss: e.getAttribute('imagesrcset'), t: e.type }));
  const cls0 = await page.evaluate(() => window.__cls);
  // scroll celé stránky -> CLS
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
  await page.waitForTimeout(600);
  const cls = await page.evaluate(() => window.__cls);
  check(`výkon ${l}@390`, 'váha úvodu (bez lazy obrázků) ≤ ~1 MB', total <= 1.1 * 1024 * 1024, `${kb} kB přeneseno, ${rows.length} požadavků, obrázků mimo hero při načtení: ${lazyLoaded}`);
  check(`výkon ${l}@390`, 'hero se stahuje jednou (preload funguje)', heroReq.length === 1, heroReq.map(([u, b]) => `${u.split('/').pop()} ${Math.round(b / 1024)} kB`).join(', '));
  check(`výkon ${l}@390`, 'preload hero je WebP se srcset', preload.t === 'image/webp' && /480w/.test(preload.ss));
  check(`výkon ${l}@390`, 'CLS < 0,1 (načtení i po proscrollování)', cls < 0.1, `po načtení ${cls0.toFixed(4)}, po scrollu ${cls.toFixed(4)}`);
  await ctx.close();
}
// hlavičky (jen záznam)
const cacheRows = [];
for (const p of ['', 'assets/css/style.css', 'assets/js/main.js', 'assets/img/hero-okoli-480.webp', 'sitemap.xml']) {
  const r = await fetch(`${BASE}/${p}`, { headers: { 'accept-encoding': 'gzip, br' } });
  cacheRows.push(`${p || '/'}: cache-control=${r.headers.get('cache-control')}; etag=${r.headers.get('etag') ? 'ano' : 'ne'}; encoding=${r.headers.get('content-encoding') || '–'}; type=${r.headers.get('content-type')}`);
}
rec('výkon', 'HTTP hlavičky (jen záznam)', 'INFO', cacheRows.join(' || '));

await browser.close();
const f = results.filter((r) => r.status === 'FAIL').length, w = results.filter((r) => r.status === 'WARN').length, p = results.filter((r) => r.status === 'PASS').length;
console.log(`\nHotovo: ${p} PASS, ${w} WARN, ${f} FAIL`);
writeFileSync(OUT, JSON.stringify(results, null, 1));
process.exit(f ? 1 : 0);
