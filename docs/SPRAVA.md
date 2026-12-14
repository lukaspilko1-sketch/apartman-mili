# Správa a provoz webu Apartmán Mili

Stručný návod pro provoz. Technické zásady a struktura projektu jsou v `CLAUDE.md`, výsledky kontroly kvality v `docs/QA-F4.md`.

## 1. Přehled

1. Web je statický (HTML/CSS/JS bez frameworku) a běží na **GitHub Pages**: větev `main`, složka `/ (root)`.
2. Primární adresa: **https://www.apartmankorenov.cz** (jazyky: `/`, `/pl/`, `/de/`).
3. Doména `apartmankorenov.cz` je u Českého hostingu (DNS spravuje Lukáš).
4. Soubor **`CNAME`** v kořeni repa obsahuje jen `www.apartmankorenov.cz`. **Nesmí se smazat ani přepsat**, jinak Pages přestanou doménu obsluhovat. `build.py` s ním nepracuje.
5. `index.html`, `pl/index.html`, `de/index.html`, `robots.txt` a `sitemap.xml` jsou **generované**, neupravují se ručně (vždy `python build.py`).

## 2. DNS záznamy (Český hosting)

| Název | Typ | Hodnota |
|---|---|---|
| `www` | CNAME | `lukaspilko1-sketch.github.io` |
| `@` (holá doména) | A (4×) | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| `@` (holá doména) | AAAA (4×) | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |

Poznámky z nasazení:

1. CNAME pro `www` nešel přidat, dokud mělo `www` jiný záznam (A, AAAA nebo TXT). Staré záznamy směřující na výchozí server hostingu bylo nutné smazat.
2. Po změně DNS může GitHub kontrolu domény hlásit chybně i několik hodin (zastaralá paměť resolverů). Pomůže **Check again**, případně doménu v nastavení Pages odebrat (**Remove**) a zadat znovu.
3. Ověření DNS: https://dns.google/resolve?name=www.apartmankorenov.cz&type=CNAME (odpověď má obsahovat `lukaspilko1-sketch.github.io`).

## 3. GitHub Pages

1. Repo → **Settings → Pages**.
2. Source: větev `main`, složka `/ (root)`.
3. Custom domain: `www.apartmankorenov.cz`.
4. **Enforce HTTPS** zapnuto.

Nastavení Pages a domény mění jen Lukáš.

## 4. Jak publikovat změnu

1. Upravit `content.py` (texty, konfigurace) nebo `assets/css/style.css`, `assets/js/main.js`.
2. `python build.py` (na Windows `python`, ne `python3`).
3. `npm run qa` (lokálně, viz bod 6). Má skončit bez FAIL.
4. `git add` a `git commit` (malé commity, česky: `content:`, `fix:`, `feat:`, `style:`, `docs:`, `chore:`).
5. `git push`.
6. Nasazení Pages trvá zhruba 1–2 minuty (průběh: záložka **Actions** v repu).
7. Ověřit živě: stránka se změnou, případně `BASE=https://www.apartmankorenov.cz npm run qa`.

Lokální náhled: `python -m http.server 8000` a otevřít `http://localhost:8000/` (ne soubor z disku, odkazy na `pl/` a `de/` přes `file://` nefungují).

## 5. Časté úpravy

1. **Změna textu:** upravit v `content.py` ve **všech jazycích** (CS, PL, DE; nový klíč musí být ve všech, jinak build selže). Při změně CS zkontrolovat PL a DE.
2. **Výměna fotky:** nový originál do `podklady/x1–x11.jpg` (složku `podklady/` jinak needitovat), pak `python tools/optimize_images.py` a `python build.py`. Alt texty jsou v `content.py` (CS/PL/DE). Při změně rozměrů upravit `w`/`h` u fotky v `content.py`.
3. **Booking.com odkaz:** `CONFIG["booking_url"]` v `content.py` (slovník `cs`/`pl`/`de`). Používají ho všechna tlačítka „Rezervovat“, Kontakt a odkaz `sameAs` v JSON-LD.
4. **Kontakt a provozovatel:** doplnit e-mail, telefon, WhatsApp a provozovatele do `CONFIG` v `content.py`. Prázdné položky se na webu nezobrazují. Údaje doplňuje jen majitel.
5. **Angličtina:** přidat `T["en"]` se stejnými klíči jako ostatní jazyky a `"en"` do `ENABLED_LANGS` v `content.py`, pak `python build.py`. Menu je na to připraveno (počítá se se 4. jazykem).

## 6. Kontrola kvality

1. `npm run qa`: Playwright, axe, SEO a odkazy. Spustí si vlastní lokální server a skončí bez FAIL (varování k Booking.com s HTTP 202 je v pořádku, jde o ochranu proti robotům).
2. Živý web: `BASE=https://www.apartmankorenov.cz npm run qa` (v PowerShellu `$env:BASE='https://www.apartmankorenov.cz'; npm run qa`).
3. `npm run screenshots`: snímky 390/768/1440 px × cs/pl/de do složky `screenshots/` (v gitu se neukládá).
4. Cíle Lighthouse (mobil, SUPERPROMPT kap. 9): Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100. Poslední měření je v `docs/QA-F4.md`.
5. Jednorázová příprava nástrojů: `npm install` a `npx playwright install chromium`.

## 7. Když se něco pokazí

1. **Vrátit poslední commit:** `git revert HEAD`, pak `git push` (historii nepřepisovat).
2. **Soubor `CNAME`:** musí v kořeni existovat a obsahovat přesně `www.apartmankorenov.cz`. Pokud chybí, obnovit z gitu (`git checkout <commit> -- CNAME`).
3. **DNS:** zkontrolovat záznamy podle bodu 2 a ověření přes dns.google.
4. **Nastavení Pages:** zkontrolovat bod 3 (větev, složka, doména, HTTPS). Při chybě „Deployment failed“ pomůže znovu spustit nasazení v záložce Actions, případně prázdný commit.
5. **Generované soubory se liší od očekávání:** `python build.py` musí vždy dát stejný výsledek (po rebuildu se nesmí změnit `git status`).

## 8. Upozornění

GitHub Pages jsou **veřejně dostupné**, i když je repo privátní. V repu proto nesmí být žádná citlivá data (hesla, tokeny, soukromé údaje, interní dokumenty). Složka `podklady/` je součástí repa, uvnitř nesmí být nic, co nemá být veřejné.

## 9. Google Search Console

1. **Ověření vlastnictví domény:** hotovo. Doména `apartmankorenov.cz` je v Google Search Console ověřena jako typ **Doména** přes DNS záznam TXT u Českého hostingu. Záznam TXT se nesmí z DNS mazat, jinak ověření zanikne. Hodnota záznamu a přístup do GSC se v repu neuvádějí.
2. **Sitemapa:** `https://www.apartmankorenov.cz/sitemap.xml` je odeslána a načtena (3 adresy: `/`, `/pl/`, `/de/`). Po přidání jazyka nebo stránky ji `python build.py` přegeneruje a GSC ji načte sama.
3. **Kde sledovat:** indexace v sekci **Stránky** (Indexing → Pages), dotazy a zobrazení v sekci **Výkon** (Performance).
4. Seznam Webmaster Tools a analytika zatím ne, později podle potřeby.
