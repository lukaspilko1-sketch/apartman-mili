# QA F4 – živý web https://www.apartmankorenov.cz

Měřeno 14. 12. 2026 na verzi `c478f68` (F3). Nástroje: Playwright 1.65 (Chromium), axe-core, Lighthouse 13.8 (Chrome, mobilní profil, živé URL). Testy jsou v `tests/qa.mjs`, spouští se `npm run qa` (výchozí cíl je živý web, `BASE=…` přepíše).

**Souhrn:** 206 PASS, 12 WARN, 6 FAIL. Všech 6 FAIL je jeden nález (menu bez JavaScriptu). Žádná změna v kódu webu v rámci F4 nebyla provedena, jen jsou přidány testy a tento report.

## 1. Lighthouse (mobil, živé URL)

| URL | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/` (CS) | 99 | 100 | 100 | 100 | 1,3 s | 1,7 s | 50 ms | 0 |
| `/pl/` | 100 | 100 | 100 | 100 | 1,0 s | 1,4 s | 40 ms | 0 |
| `/de/` | 99 | 100 | 100 | 100 | 1,0 s | 1,4 s | 140 ms | 0 |

Cíl (≥ 95 / 100 / 100 / 100) splněn ve všech jazycích. Celková váha 336 KiB. Jediné drobné odchylky od 100 u Performance (FCP/LCP/Speed Index, TBT 140 ms v DE) jsou v rozptylu měření, bez nutnosti zásahu. Měření je z jedné lokální sítě, hodnoty se mezi běhy mírně liší.

## 2. Funkční testy (Playwright, 390 a 320 px × CS/PL/DE)

| Kontrola | Výsledek | Hodnota | Návrh opravy |
|---|---|---|---|
| Načtení bez chyb v konzoli a bez neúspěšných požadavků | PASS (6/6) | 0 chyb | – |
| Žádný vodorovný scroll | PASS (6/6) | scrollWidth ≤ viewport i na 320 px | – |
| Mobilní menu: `aria-expanded`, zavření po kliku, Esc + návrat fokusu | PASS (6/6) | | – |
| Přepínač jazyků: 3 jazyky, aktuální `aria-current`, přechod funguje | PASS (6/6) | | – |
| Cílová URL přepínače je kanonická | **WARN** (6/6) | odkazy míří na `/pl/index.html`, `/index.html`, canonical je `/pl/`, `/` | viz návrh A |
| Lightbox: otevření, šipky vpřed/zpět, Esc, fokus zpět na miniaturu, alt | PASS (6/6) | | – |
| Sticky lišta: skrytá v hero, viditelná po odrolování | PASS (6/6) | | – |
| Všechna „Rezervovat“ → správná Booking.com URL (cs/pl/de), `_blank`, `noopener` | PASS (6/6) | 5 odkazů na stránku | – |

## 3. Web bez JavaScriptu

| Kontrola | Výsledek | Hodnota | Návrh opravy |
|---|---|---|---|
| `.reveal` nezakrývá obsah (390 / 320 / 1440 px) | PASS | 0 skrytých prvků | – |
| Bez vodorovného scrollu | PASS | | – |
| Desktop (1440 px): navigace dostupná | PASS | 7 odkazů viditelných | – |
| **Mobil (390, 320 px): navigace dostupná** | **FAIL** (6/6) | menu je skryté a tlačítko „Menu“ bez JS nic nedělá; odkazy v hlavičce ani přepínač jazyků nejsou dosažitelné (přepínač v patičce ano) | viz návrh B |
| Přepínač jazyků v patičce (odkazy) | PASS | 3 odkazy | – |

Obsah je bez JS čitelný a stránka jde projít scrollováním. Chybí jen navigace na mobilu.

## 4. Přístupnost

| Kontrola | Výsledek | Hodnota | Návrh opravy |
|---|---|---|---|
| axe-core (WCAG 2.x A/AA + 2.2 AA + best-practice), 390 a 1440 px × 3 jazyky | PASS | 0 serious/critical | – |
| Kontrast textu (axe `color-contrast`) | PASS | 125 prvků na 390 px, 135 na 1440 px | – |
| axe nižší závažnost | **WARN** (390 px × 3 jazyky) | `region/moderate`: `.sticky-cta` je mimo landmark | viz návrh C |
| Jeden H1, pořadí nadpisů bez přeskoku | PASS | `1 2 3 3 2 2 …` | – |
| Alt u všech `<img>`, neprázdný u fotek v obsahu | PASS | 0 chybějících | – |
| První Tab = skip-link, viditelný focus u všech prvků | PASS | outline ≥ 2 px | – |

## 5. SEO a obsah

| Kontrola | Výsledek | Hodnota |
|---|---|---|
| `<title>` ≤ 60 znaků | PASS | CS 53, PL 51, DE 50 |
| Meta description ≤ 155 znaků | PASS | CS 141, PL 153, DE 139 |
| Canonical = adresa stránky | PASS | `/`, `/pl/`, `/de/` |
| hreflang cs, pl, de, x-default, absolutní | PASS | |
| Canonical / hreflang / sitemap shodné | PASS | 3 stejné adresy |
| `robots.txt` povoluje indexaci, odkazuje na sitemap | PASS | |
| Bez `noindex` | PASS | `index, follow` |
| JSON-LD parsuje, jen ověřené údaje | PASS | bez ceny, hodnocení, telefonu, e-mailu, počtu pokojů |
| Bez textu „NÁVRH“ / „TODO“ ve vygenerovaném HTML | PASS | |
| `og:image` absolutní | PASS | |

## 6. Odkazy

| Odkaz | Výsledek | Poznámka |
|---|---|---|
| Interní kotvy (`#…`) | PASS | všechny mají cíl |
| `/`, `/pl/`, `/de/` | PASS | 200 |
| Mapy.cz | PASS | 200 |
| Google Maps | PASS | 200 |
| Booking.com CS / PL / DE | **WARN** | HTTP 202 (ochrana proti robotům), ověřit ručně v prohlížeči |

## 7. Výkon

| Kontrola | Výsledek | Hodnota |
|---|---|---|
| Váha úvodu na 390 px (bez scrollu) | PASS | 335 kB přeneseno, 13 požadavků (cíl ~1 MB) |
| Hero se stahuje jednou, preload funguje | PASS | `hero-okoli-800.webp` 105 kB, preload WebP se `srcset` |
| CLS po načtení i po proscrollování | PASS | 0,0000 |
| HTTP hlavičky GitHub Pages (jen záznam) | INFO | `cache-control: max-age=600`, ETag ano, gzip pro HTML/CSS/JS; ovlivnit nelze |

Pozn.: při načtení bez scrollu se stáhne i 9 dalších fotek (lazy loading v Chromiu začíná před okrajem viewportu), celková váha je i tak 335 kB.

## Návrhy změn ke schválení

**A) Kanonické adresy v přepínači jazyků (SEO, drobné).** `page_href()` v `build.py` generuje odkazy `pl/index.html` a `../index.html`, takže po přepnutí jazyka se uživatel dostane na `/pl/index.html` a `/index.html`, zatímco canonical, hreflang a sitemap používají `/pl/` a `/`. Duplicitní adresy ošetřuje canonical, ale je lepší odkazovat přímo na kanonické URL. Návrh: odkazy `../pl/`, `../`, `./` (adresář). Pozor: při lokálním prohlížení souborů z disku (`file://`) by odkazy do adresáře neotevřely stránku, takže lokální náhled by si žádal drobnou úpravu (např. přepínač jen při buildu s `site_url`).

**B) Navigace bez JavaScriptu na mobilu (přístupnost, střední).** Přidat do `style.css` pravidla pro stav bez třídy `.js` na `<html>`: skrýt `.menu-btn` a zobrazit `.nav` jako statický seznam odkazů (`html:not(.js) .nav { display: block; position: static; }`, `html:not(.js) .menu-btn { display: none; }`). Třída `js` se nastavuje inline skriptem v `<head>`, takže uživatelé s JS se nijak nezmění.

**C) Landmark pro sticky lištu (přístupnost, drobné).** Axe hlásí `region/moderate`: `.sticky-cta` leží mimo landmark. Návrh: změnit `<div class="sticky-cta">` na `<aside class="sticky-cta" aria-label="…">` (popisek přeložit do CS/PL/DE).

**D) Bez zásahu:** Lighthouse Performance 99–100 (TBT 140 ms v DE) leží v rozptylu měření, nic není potřeba opravovat. Cache hlavičky GitHub Pages (`max-age=600`) neovlivníme.

## Po opravách (živý web, verze `378d82d`)

Návrhy A, B a C byly schváleny a provedeny v samostatných commitech (`fix: přepínač jazyků…`, `fix: navigace bez JavaScriptu…`, `feat: sticky lišta jako <aside>…`). Změřeno znovu na https://www.apartmankorenov.cz po nasazení GitHub Pages (živé HTML obsahuje `<aside class="sticky-cta" aria-label="…">`).

| Kontrola | Před | Po |
|---|---|---|
| Testy `npm run qa` (živý web) | 206 PASS, 12 WARN, 6 FAIL | **218 PASS, 3 WARN, 0 FAIL** |
| Bez JS na mobilu (390 a 320 px × 3 jazyky): navigace | FAIL (6×) | PASS: statický seznam odkazů + přepínač jazyků |
| Přepínač jazyků: kanonická cílová URL | WARN (6×), `/pl/index.html`, `/index.html` | PASS: `/pl/`, `/de/`, `/` |
| axe `region/moderate` (sticky lišta) | WARN (3×) | PASS: 0 nálezů |
| Booking.com CS/PL/DE | WARN (HTTP 202, ochrana proti robotům) | WARN (beze změny, ověřit ručně) |
| Lighthouse Performance CS / PL / DE | 99 / 100 / 99 | 100 / 100 / 100 |
| Lighthouse Accessibility, Best Practices, SEO | 100 / 100 / 100 | 100 / 100 / 100 |
| LCP / TBT / CLS (CS) | 1,7 s / 50 ms / 0 | 1,4 s / 60 ms / 0 |

Zbylé 3 varování jsou jen Booking.com a nejde o chybu webu. Lighthouse se mezi běhy mírně liší, rozdíl v Performance (99 → 100) je v rozptylu měření a není přičitatelný změnám.

**Další změny souvisejí s opravou A:** `tools/screenshots.mjs` i `tests/qa.mjs` si spouštějí vlastní lokální server (`tools/serve.mjs`), protože odkazy na složky nefungují přes `file://`. `npm run qa` běží ve výchozím stavu lokálně, na živý web se míří přes `BASE=https://www.apartmankorenov.cz npm run qa`. Třída `js` se nově nastavuje inline skriptem v `<head>` (dřív na konci `<body>`), aby se pravidla pro stav bez JS neprojevila ani na okamžik uživatelům s JS.
