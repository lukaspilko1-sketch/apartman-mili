# SUPERPROMPT – web Apartmán Mili (Kořenov)

> Zadání a pracovní pravidla pro Claude Code. **Verze 3.0 · 14. 12. 2026** · Lukáš (webmaster) s Claude.
> Stav: fáze F0–F5 hotové, web běží ostře na https://www.apartmankorenov.cz. Search Console je ověřena a sitemapa odeslána. Zbývají jen otevřené body v kapitole 11.

---

## 0. Než začneš

1. Přečti `CLAUDE.md` (příkazy, struktura, aktuální rozhodnutí), pak `content.py` (texty, konfigurace), `build.py` (generátor), `assets/css/style.css`, `assets/js/main.js`. Vygenerované `index.html`, `pl/index.html`, `de/index.html`, `robots.txt` a `sitemap.xml` se **needitují ručně**.
2. Web je živý a indexovatelný. Každou změnu proto ověř (`python build.py`, `npm run qa`) a pushuj až po schválení Lukášem.
3. **Nic si nevymýšlej.** Ceny, kontakty, vzdálenosti, vybavení a pravidla ber jen z podkladů (kapitola 3). Co chybí, nech prázdné v `CONFIG` nebo označ `TODO(majitel): …` a zapiš do kapitoly 11. Věty, které nejsou v podkladech, mají komentář `NÁVRH: ke schválení`.
4. Komunikuj česky, stručně, kroky číslované. Na konci práce: co je hotové, co jsi rozhodl sám a proč, otázky.

---

## 1. Kontext a cíl

**Apartmán Mili** je 1+1 apartmán (32 m²) v přízemí domu „Beruška“ v Kořenově v Jizerských horách, který pronajímají známí. Hosté jsou z **Česka, Polska a Německa**.

- **Cíl webu:** hosté si během pár vteřin udělají představu o apartmánu a lokalitě a **přejdou na Booking.com** (primární akce: „Rezervovat termín“). Web sám rezervace nepřijímá a neukazuje ceny.
- **Cílové skupiny:** páry, rodiny s dětmi, cyklisté, běžkaři a lyžaři, pěší turisté, majitelé psů (povoleni, poplatek 500 Kč za pobyt, max. 1 zvíře). Většina návštěv z mobilu.
- **Tón:** klidný, přátelský, věcný. **Vykání ve všech jazycích** (CS vy, PL „Państwo“, DE Sie). Žádné superlativy, žádná klišé o „oáze klidu“.
- **Kdo web spravuje:** Lukáš. Texty a konfigurace se mění v `content.py`, web se přegeneruje příkazem `python build.py` (na Windows `python`, ne `python3`).

---

## 2. Technologie a rozhodnutí

| Oblast | Řešení |
|---|---|
| Stack | **Čistě statické HTML/CSS/JS bez frameworku.** Tři jazykové verze generuje `build.py` z jednoho zdroje (`content.py`). Migraci na Astro nebo jiný framework jen navrhni, neprováděj ji sám. |
| Jazyky | CS (kořen), PL (`/pl/`), DE (`/de/`). Přepínač v hlavičce, v navigaci i v patičce, odkazy míří na **kanonické adresy** (`/pl/`, `/de/`, `/`). **Bez automatického přesměrování podle jazyka prohlížeče.** **Angličtina později (zatím ne):** doplnit `T["en"]` (stejné klíče, včetně `alt` u fotek) a `"en"` do `ENABLED_LANGS`. `build.py` hlídá úplnost překladů a vygeneruje `/en/`, hreflang i přepínač. Počítej se 4 jazyky (šířka přepínače na 320 px). |
| Styly | Vlastní CSS s custom properties (`:root`). Žádný Tailwind ani UI kit. |
| JavaScript | Minimum, vanilla: menu, lightbox galerie, odkrývání sekcí. **Web musí fungovat i bez JS** (třída `js` na `<html>` se nastavuje inline skriptem v `<head>`; bez ní je navigace statický seznam). |
| Písma | Systémový stack (serif nadpisy, system-ui text). Webfont jen self-hosting, **žádné Google Fonts CDN**. |
| Hosting | **GitHub Pages**, „Deploy from a branch“, větev `main`, složka `/ (root)`. Soubor `CNAME` v kořeni obsahuje `www.apartmankorenov.cz` (build ho nesmí smazat). **Pages jsou veřejně dostupné i z privátního repa, `noindex` jen žádá vyhledávače, aby stránku neindexovaly.** |
| Doména | `apartmankorenov.cz` u Českého hostingu. DNS: `www` CNAME → `lukaspilko1-sketch.github.io`; holá doména 4× A (185.199.108–111.153) a 4× AAAA (2606:50c0:8000–8003::153) na GitHub Pages. Primární adresa je **`https://www.apartmankorenov.cz`**, holá doména i `http` přesměrovávají 301. HTTPS (Enforce HTTPS) je zapnuté. Podrobný návod do `docs/SPRAVA.md` (F5). |
| Kvalita | `python build.py` bez chyb, `npm run qa` (Playwright, axe-core, Lighthouse, report v `docs/QA-F4.md`), `npm run screenshots`. Lokální náhled **přes server** (`python -m http.server 8000`, nebo `tools/serve.mjs`), ne přes `file://` (odkazy na složky by nefungovaly). |
| Git | Vlastní repo `origin` = https://github.com/lukaspilko1-sketch/apartman-mili.git, větev `main`. Commity po logických celcích, malé, česky (`feat:`, `fix:`, `content:`, `style:`, `chore:`, `docs:`, `test:`). **Push až po schválení Lukášem.** `.gitattributes` vynucuje LF (`* text=auto eol=lf`, obrázky binary), `build.py` zapisuje soubory s `newline="\n"`. Po rebuildu se nesmí změnit `git status`. Správu repa (viditelnost, obsah `podklady/`) řeší Lukáš sám. |

---

## 3. Zdroje pravdy o apartmánu

Zdroje: archivovaný inzerát na ceskehory.cz (může být neaktuální) a **nabídka na Booking.com** (stav k 13. 12. 2026), kterou Lukáš s majiteli odsouhlasil.

| Údaj | Hodnota | Poznámka |
|---|---|---|
| Typ, plocha | 1+1, 32 m², přízemí, dům „Beruška“ | |
| Adresa, GPS | Kořenov 659, 468 49 Kořenov; 50.761286 N, 15.384355 E | |
| Počet hostů | **4** | potvrzeno |
| Lůžka | 1 manželská postel, 1 samostatné lůžko, 1 rozkládací pohovka | přistýlka z inzerátu odstraněna (Booking: nejsou k dispozici), `TODO(majitel)` ověřit |
| Dispozice | předsíň, obývací a ložnicový pokoj, kuchyně s jídelním stolem, koupelna se sprchovým koutem a WC | **potvrzeno Lukášem 14. 12., text neměnit** |
| Kuchyň | sporák s troubou, mikrovlnka, myčka, lednice, rychlovarná konvice, kávovar, toustovač, kompletní nádobí | |
| Ostatní | Wi-Fi, TV, ložní prádlo, ručníky, fén, sušák na obuv, parkování zdarma u domu, ohniště | |
| Příjezd a odjezd | příjezd od 12:00, odjezd do 10:30 | schváleno (Booking) |
| Mazlíčci | povoleni, max. 1 zvíře, 500 Kč za pobyt | schváleno (Booking); všude stejně (pruh faktů, vybavení, sekce Informace) |
| Děti | všech věcí, dětská postýlka zdarma na vyžádání | schváleno (Booking) |
| Pravidla v domě | zákaz kouření, noční klid 22:00–6:00, žádné večírky | schváleno (Booking) |
| Vzdálenosti | cyklostezka 100 m, běžecké tratě 1 km, vleky 1,4 km, COOP 900 m, restaurace 900 m, bus 300 m, nádraží Kořenov 2 km | orientační |
| Výlety | Harrachov 5 km, Jizerka 6 km, Rejdice (areál) 7 km, Rokytnice n. J. (areál) 11 km | |
| Příjezd autem | silnice č. 10 směr Harrachov, pak 300 m po udržované cestě; přímý autobus z Prahy (Černý Most) | |
| **Chybí** | kontakt (telefon, e-mail), provozovatel (jméno/IČO), storno podmínky | kontakt je **záměrně jen přes Booking.com** |

Ceny web neukazuje (jsou na Booking.com).

---

## 4. Vizuální směr

**Horský domov, ne hotel:** tmavá smrková zeleň, teplá březová/krémová, měděný akcent pro akce. Klidné, vzdušné, čitelné na mobilu.

| Token | Hex | Použití |
|---|---|---|
| `--spruce` | `#1f3a33` | Logo, tmavé sekce (Lokalita), patička |
| `--paper` | `#fbf9f4` | Pozadí stránky |
| `--birch` | `#f1ede3` | Alternativní plochy, pruh faktů |
| `--ink` | `#1d2623` | Text |
| `--muted` | `#55625a` | Sekundární text |
| `--copper` / `--copper-dark` | `#a5552a` / `#8a4521` | Tlačítka „Rezervovat“, akcenty (kontrast s bílým textem ≥ 4,5:1) |
| `--sand`, `--line` | `#d9c7a6`, `#ddd5c4` | Placeholdery, linky |

- Hero: fotka přes celou šířku s **tmavším přechodem** (záměr Lukáše, aby vynikl nadpis a text), jedna primární a jedna sekundární akce.
- Nadpisy serif, text bez patek. Zaoblení 3–4 px, žádné stíny u každého bloku.
- Pohyb jen jemný (odkrytí sekcí, šipka na tlačítku), vypnutý při `prefers-reduced-motion`.
- Bez emoji, bez stock ani AI generovaných fotek apartmánu. Logo je textové + znak hory (inline SVG, `LOGO_MARK` v `build.py`, `favicon.svg`).

---

## 5. Obsah a jazyky

Struktura jedné stránky (kotvy): Hero → Fakta → **O apartmánu** (`#about`) → **Fotogalerie** (`#gallery`) → **Vybavení** (`#amenities`) → **Informace** (`#info`, „Před příjezdem“) → **Lokalita** (`#location`) → **Rezervace** (`#booking`) → **Kontakt** (`#contact`).

- Texty všech jazyků jsou v `content.py` pod klíči `cs`, `pl`, `de`. Nový klíč vždy do všech jazyků (build to hlídá). Při změně CS ukaž, co je třeba upravit v PL a DE.
- **PL a DE zatím neprošly rodilým mluvčím** (indexované pracovní překlady, komentáře `NÁVRH … (překlad z CS)`). Údaje v PL/DE nesmí obsahovat nic, co není v CS.
- Terminologie: česká místní jména beze změny; Jizerské hory = PL *Góry Izerskie*, DE *Isergebirge*.
- Měna: „500 Kč (CZK)“ bez přepočtu na zloté nebo eura.
- Kontakt, provozovatel a patička se renderují jen z vyplněných údajů v `CONFIG`.

---

## 6. Rezervační systém

- **Booking.com.** `CONFIG["booking_url"]` je slovník `{cs, pl, de}` (PL a DE s jazykovými parametry od Lukáše). Všechna tlačítka (hlavička, hero, sticky lišta, sekce Rezervace, kontakt) používají tuto adresu, otevírají se v nové záložce (`rel="noopener"`). Odkazy ručně ověřeny 14. 12. 2026.
- Nabídka se na Booking.com jmenuje **„Útulný byt v Jizerských horách“**, web „Apartmán Mili“. V sekci Rezervace je věta s tímto názvem (`book_name_note`).
- Booking.com odpovídá robotům HTTP 202 (ochrana), automatický test to hlásí jako varování, ne chybu.
- Kontakt zatím jen přes Booking.com („Napsat ubytovateli na Booking.com“). Případný vlastní e-mail/telefon později doplnit do `CONFIG`.

---

## 7. Fotky

- Ve webu jsou **fotky majitelů bez vodoznaku**, souhlas s jejich zveřejněním je potvrzen. Soubory v `assets/img/` (hero, okolí, dům, obývák, kuchyně, jídelní stůl, předsíň, postele, koupelna). Varianty (`srcset`, WebP + JPEG, 480/800/1200 + plná šířka) vyrábí `python tools/optimize_images.py` z originálů `podklady/x1–x11.jpg`. Hero se preloaduje, ostatní `loading="lazy"`, rozměry `width`/`height` kvůli CLS.
- **OG obrázek** 1200×630 (`assets/img/og-image.jpg`) pro sdílení.
- Fotky okolí od jiných uživatelů ceskehory.cz (kaple Tesařov) **nepoužívat** bez souhlasu autorů.
- Při výměně fotek: zkontrolovat pořadí galerie, alt texty v CS/PL/DE, `w`/`h` v `content.py`, spustit optimalizaci a build.
- Chybějící fotky (zima/léto, výhled, exteriér v zimě): zapsat do otevřených bodů, jen pokud je majitelé mají.

---

## 8. SEO, GDPR, měření

- Každý jazyk: unikátní `<title>` (≤ 60) a meta description (≤ 155), `lang`, canonical, `hreflang` (cs, pl, de, x-default), OG a Twitter meta (`og:locale`, `og:image`), JSON-LD `LodgingBusiness` **jen s ověřenými údaji** (check-in/out, zvířata, vybavení, `sameAs` Booking.com, bez ceny, hodnocení, telefonu a počtu pokojů).
- `CONFIG["site_url"] = "https://www.apartmankorenov.cz"`, `CONFIG["indexing"] = True`: `robots.txt` povoluje indexaci a odkazuje na `sitemap.xml` (3 adresy).
- Žádné cookies, žádné trackery, žádné iframy. Mapa jsou jen odkazy na Mapy.cz a Google Maps.
- **Měření:** zatím stačí **Google Search Console** (výkon ve vyhledávání, indexace, dotazy, země) a **Seznam Webmaster Tools** (Seznam má v Česku stále významný podíl). Ty neukážou návštěvnost mimo vyhledávání ani **kliknutí na Booking.com**. Pokud to majitelé budou chtít, navrhni nástroj **bez cookies** (Plausible nebo Umami, případně vlastní počítání kliknutí), doplň místo v `build.py` a zmínku do informací o ochraně údajů. Do té doby žádný skript třetí strany.
- Právní údaje (provozovatel, IČO, zásady ochrany osobních údajů) jen z podkladů od majitelů (`TODO(majitel)`).

---

## 9. Kvalita, přístupnost, výkon

Výsledek F4 na živém webu (`docs/QA-F4.md`): **Lighthouse mobil 100 / 100 / 100 / 100** (CS, PL, DE), `npm run qa` 218 PASS, 3 WARN (jen Booking.com 202), 0 FAIL, axe 0 nálezů, CLS 0, váha úvodu ~335 kB.

Pravidla pro každou další změnu:
- Lighthouse (mobil): Performance ≥ 95, Accessibility, Best Practices a SEO 100.
- WCAG 2.2 AA: jeden H1, skip-link, viditelný focus, kontrast ≥ 4,5:1, alt texty, klávesnice (Esc, šipky), `aria-expanded`, landmarky (sticky lišta je `<aside aria-label>`).
- Funkční od 320 px bez vodorovného scrollu, i bez JavaScriptu.
- Bez layout shiftu, váha úvodu do ~1 MB.
- `npm run qa` (lokálně přes vlastní server, živě přes `BASE=https://www.apartmankorenov.cz npm run qa`).

---

## 10. Postup po fázích

| Fáze | Obsah | Stav |
|---|---|---|
| **F0 – Příprava** | Kód v0.1, git, `CLAUDE.md`, Playwright | ✅ hotovo |
| **F1 – Fotky** | Fotky bez vodoznaku, `srcset`/WebP, alt texty | ✅ hotovo |
| **F2 – Obsah** | Booking.com, PSČ, praktické informace, zvířata, kontakt přes Booking | ✅ hotovo |
| **F3 – Jazyky a SEO** | OG obrázek, JSON-LD, hreflang, sitemap, PL vykání | ✅ hotovo (rodilý mluvčí PL/DE zbývá) |
| **F4 – QA** | Playwright, axe, Lighthouse, oprava navigace bez JS, kanonické odkazy, landmark | ✅ hotovo, report `docs/QA-F4.md` |
| **F5 – Spuštění a provoz** | `docs/SPRAVA.md` (DNS u Českého hostingu, GitHub Pages, `CNAME`, HTTPS), Search Console (ověřeno DNS TXT, sitemapa odeslána a načtena), odkazy na web z Booking.com a dalších míst jsou v kap. 11 | ✅ hotovo |

Na konci každé práce: 1. co je hotové, 2. výsledek testů/screenshoty, 3. nové `TODO(majitel)` / `NÁVRH`, 4. rozhodnutí, která jsi udělal sám, a proč, 5. otázky.

---

## 11. Otevřené body (k 14. 12. 2026)

- **Kontakt a provozovatel:** vlastní e-mail/telefon a provozovatel/IČO zatím nejsou (záměr: kontakt jen přes Booking.com).
- **Přistýlka:** `TODO(majitel)`: v lůžkách odstraněna podle Booking.com, ověřit.
- **Rodilý mluvčí pro PL a DE** (texty jsou už indexované, komentáře `NÁVRH (překlad z CS)` u `contact_lead`).
- **Angličtina:** později.
- **Repo `podklady/`:** obsahuje originály fotek x1–x11 a soubor z jiného projektu, který s webem nesouvisí; viditelnost repa a obsah `podklady/` řeší Lukáš (viz bod „Hosting“: Pages jsou veřejné).
- **Seznam Webmaster Tools:** volitelné, zatím jen Google Search Console (ta je ověřená a má odeslanou sitemapu).
- **Odkaz na nový web** doplnit na Booking.com (pokud to listing umožňuje), ceskehory.cz a sociální sítě.
- **Měření kliknutí na Booking.com** (nástroj bez cookies), jen pokud o to majitelé stojí.
- **Ceník, FAQ, recenze:** jen pokud majitelé chtějí (jen skutečné, se souhlasem hostů).

---

## 12. Co nedělat

- Žádné vymyšlené ceny, recenze, ocenění, parametry ani akce.
- Žádné stock ani AI generované fotky apartmánu, žádné cizí fotky bez souhlasu autora.
- Žádné Google Fonts CDN, trackery, cookie lišty bez důvodu, iframy.
- Žádný carousel v hero, žádné automatické přehrávání.
- Neměň obsah `podklady/` (originály fotek a pomocné soubory).
- Neměň texty dispozice a schválené sekce „Před příjezdem“ bez pokynu.
- Nepřidávej framework ani nový build řetězec bez souhlasu.
- Nepushuj bez schválení a nesahej na nastavení DNS, domény ani GitHub Pages (to dělá Lukáš).
