# Apartmán Mili – pokyny pro Claude Code

Statický třijazyčný web (CS/PL/DE) apartmánu v Kořenově. Zadání a fáze: `SUPERPROMPT.md` (platí vždy, čti ho první). Komunikace česky, stručně, vykání v textech webu.

## Příkazy
```bash
python build.py            # přegeneruje index.html, pl/, de/, robots.txt (na Windows `python`, ne `python3`)
npm run screenshots        # screenshoty 390/768/1440 px × cs/pl/de do screenshots/
```
Po `npm install` + `npx playwright install chromium` (jednorázově). **Lokální náhled:** `python -m http.server 8000` a otevřít `http://localhost:8000/` (nikoli soubor z disku: odkazy na jazyky míří na složky `pl/`, `de/`, které přes `file://` nefungují).
QA: `npm run qa` (spustí si vlastní lokální server; živý web: `BASE=https://www.apartmankorenov.cz npm run qa`). `screenshots` a `qa` si také spouštějí vlastní server (`tools/serve.mjs`).

## Struktura
- `content.py` – **jediný zdroj** textů (`T["cs"|"pl"|"de"]`), konfigurace (`CONFIG`), fotek (`HERO_PHOTO`, `LOCATION_PHOTO`, `GALLERY`)
- `build.py` – generátor HTML (šablona v `render()`), hlídá úplnost překladů (`check_languages`)
- `assets/css/style.css` – tokeny v `:root`, styly po sekcích; `assets/js/main.js` – menu, lightbox, reveal
- `assets/img/` – fotky; `podklady/` – originály a zálohy, **needitovat**
- `index.html`, `pl/index.html`, `de/index.html`, `robots.txt` – **generované**, neupravovat ručně
- `tools/screenshots.mjs` – Playwright screenshoty

## Jak změnit
- **Text:** upravit v `content.py` ve všech jazycích (nový klíč do všech, jinak build selže), pak `python build.py`. Změna CS = ukázat, co upravit v PL/DE.
- **Foto:** přepsat soubor v `assets/img/` pod stejným názvem, případně `w`/`h` v `content.py`; alt texty v CS/PL/DE.
- **Kontakt, rezervační URL, PSČ, provozovatel:** `CONFIG` v `content.py`. Prázdné se nezobrazí.
- **Angličtina později:** `T["en"]` se stejnými klíči + `"en"` do `ENABLED_LANGS`.

## Pravidla
- Nic si nevymýšlet (ceny, kontakty, vybavení). Chybějící údaje = `TODO(majitel)`, vymyšlené věty = komentář `NÁVRH: ke schválení`.
- Bez frameworku, bez Google Fonts CDN, bez trackerů/cookies/iframů, bez nového build řetězce bez souhlasu.
- Git: vlastní repo, `origin` = https://github.com/lukaspilko1-sketch/apartman-mili.git (větev `main`, GitHub Pages ze složky `/ (root)`). Commity po logických celcích, malé, česky (`feat:`, `fix:`, `content:`, `style:`, `chore:`). **Push až po schválení Lukášem.** Správu repa a jeho veřejnost (viditelnost, `podklady/`) řeší Lukáš sám.
- Konce řádků: `.gitattributes` vynucuje LF (`* text=auto eol=lf`, obrázky binary), `build.py` zapisuje generované soubory s `newline="\n"`. Po rebuildu se nesmí změnit `git status`.
- Na konci každé fáze: hotovo, screenshoty, nové TODO/NÁVRH, vlastní rozhodnutí, otázky; pak počkat na schválení.

## Aktuální rozhodnutí
- **Rezervační systém:** Booking.com. Adresy jsou v `CONFIG["booking_url"]` (slovník `cs`/`pl`/`de`, PL a DE s jazykovými parametry od zadavatele). Všechna tlačítka „Rezervovat“ i CTA v Kontaktu používají tuto adresu.
- **Kontakt:** zatím jen přes Booking.com, záměrně. E-mail, telefon, WhatsApp a provozovatel v `CONFIG` zůstávají prázdné a na webu se nezobrazí.
- **Fotky:** `assets/img/` obsahuje fotky majitelů bez vodoznaku, souhlas s jejich zveřejněním je potvrzen. Varianty (`srcset`, WebP) vyrábí `python tools/optimize_images.py` z originálů v `podklady/x1–x11.jpg`.
- **Dispozice** („Obývací a ložnicový pokoj“) a sekce „Před příjezdem“ (údaje z Booking.com) jsou schválené, texty neměnit bez pokynu.
- Menu přepíná na mobilní verzi do 1180 px (nejširší je polské menu, počítá se i se 4. jazykem).
- **Ostrý provoz:** web běží na https://www.apartmankorenov.cz (www je primární, holá doména přesměrovává), indexace je zapnutá (`CONFIG["indexing"] = True`), soubor `CNAME` se nesmí smazat. Zatím jediné měření je Google Search Console (analytika a Seznam Webmaster Tools později). Provozní návod: `docs/SPRAVA.md`, výsledky kontroly kvality: `docs/QA-F4.md`.
- **Stav fází:** F0–F4 hotové, F5 (provoz a dokumentace) probíhá.

## Budoucí úkoly (neblokující)
- Vlastní e-mail a telefon, provozovatel/IČO.
- Google Search Console: ověření domény (TXT) a odeslání sitemapy.
- Anglická verze (zatím ne, viz `ENABLED_LANGS`).
- Kontrola PL a DE rodilým mluvčím.
