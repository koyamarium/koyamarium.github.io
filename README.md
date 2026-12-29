# koyamarium | Independent Science Studio

**Science, closer to life.**

科学を、科学のままに、もっと身近に。
本・アプリ・教材・写真を通じて、科学と日常をつなぎます。

Website: **https://koyamarium.github.io/**

The homepage is a compact public portfolio: a short studio introduction and one photograph, four direct entry points (**Articles & essays**, **Learning & apps**, **Books**, and **Photographs**), the public contact email. Articles lead to the public note profile, koyamarium (`https://note.com/hr_koyama`); the English entry explicitly labels those articles as Japanese. The language switch translates portfolio introductions, not the external note articles. In English the entry order is learning/research, books, photographs, then Japanese articles; Japanese retains articles first. Displayed numbers and keyboard order follow the selected language. Learning, research and apps lead to `/research/`, with learning resources, an app section containing the two upcoming iPhone apps, and archives/web works, including the projects below:

- [Optical Atlas — 光学系のギャラリー](https://koyamarium.github.io/optics/) (Japanese)

Japanese and English are available using the language buttons or `?lang=ja` / `?lang=en`. The selected language follows links to the bilingual projects.


The homepage includes YouTube, Instagram and X links below the Moon photograph and its camera details. All three use `@koyamarium`; the links remain visible without JavaScript. Keep their URLs in sync with the homepage’s `Person.sameAs` metadata.

## Books

The bilingual [Books page](https://koyamarium.github.io/books/) is generated from `books/catalog.json`. The homepage links to the catalog; its upcoming-works section also highlights the forthcoming novel. Published books have a verified Amazon ASIN and a link for sampling and purchase. Forthcoming books are explicitly labeled **To be published**, without an invented release date or purchase link. The book editions listed here are Japanese; English descriptions introduce those editions.

To add a book or update availability:

1. Update its public metadata, short descriptions, and `published` / `upcoming` status in `books/catalog.json`. Set `asin` when the Amazon product page is available.
2. Add the authorized cover image under `books/covers/`.
3. Run `node scripts/build-books.mjs` from the repository root. Commit the catalog, generated `books/index.html`, and any changed cover together.
4. Check `/books/?lang=ja` and `/books/?lang=en`. Keep private production notes and submission records outside this repository.

The site hosts cover images and descriptions; reading samples are reached through the Amazon product page. Full book manuscripts and EPUB files are not included. The forthcoming novel page contains an authorized short opening excerpt.

## Homepage editing

The final `#contact` section displays the public address `koyamarium@gmail.com` and links directly to `mailto:koyamarium@gmail.com`. Japanese and English copy explain that the visitor’s email application opens. Keep the default Japanese HTML and the translations in `home.js` synchronized.

Edit `index.html`, `research/index.html`, `home.css`, and `home.js`. Both pages share the paper-and-ink style and Japanese/English text in the `copy` object. Keep default Japanese HTML in sync so the page and all destinations work without JavaScript. Add new learning resources and public web works to `/research/`; keep the homepage's four category links compact. Unreleased app source code stays private; approved introduction pages may be published before App Store release.

`#portfolio` and `#contact` stay on the homepage. Existing `#writing`, `#books`, and `#photographs` anchors target their entry cards. Old `#projects` links forward to the appropriate work in `/research/` when JavaScript is enabled, with a visible category-card fallback otherwise. The books generator now writes only `/books/index.html` and never reinserts detailed teasers into the homepage. The site uses system fonts, local assets and no framework or external runtime dependencies.

```sh
python3 -m http.server 4180 --bind 127.0.0.1
```

GitHub Pages serves the `main` branch at `/` from this user-site repository. Project sites retain their existing URLs and deployment settings.

## Market Chart Atlas

The bilingual [Market Chart Atlas](https://koyamarium.github.io/market-chart-atlas/) lives in `market-chart-atlas/`, linked from the **Archives & web works** group in `/research/`. It is a static, dependency-free technical indicator gallery: moving averages (SMA / EMA), MACD, Wilder RSI, and Bollinger Bands, compared on the same 12 curated historical cases across eight US stocks and two index ETFs.

- `cases.json`: bilingual observation, question, and retrospective commentary. The observation date is a US trading-session date.
- `data.json`: finite Yahoo Finance daily OHLC/volume snapshots, with source and actual retrieval date. Each case has 130 preceding sessions, the observation session, and 20 following sessions. Prices reflect splits (including subsequent splits), not dividends.
- `app.js`, `style.css`, `index.html`: interactive charts, category/search filters, shareable case anchors, language controls, and accessible per-session slider. Future data and retrospective commentary are hidden until revealed. Initial chart: 81 sessions through observation; reveal: 101 sessions. Indicator warm-up uses preceding data.
- `indicators.mjs`: trailing SMA, fixed prior-20-session high/low reference levels, and close-to-close percentage calculation. These are not trading strategy returns.

Preview from the repository root using the server above and visit `/market-chart-atlas/?lang=ja` or `?lang=en`. No build is needed for GitHub Pages. Refresh snapshots deliberately with `python3 scripts/fetch-market-data.py` (network required). Refreshing can change historical prices when the provider applies subsequent corporate actions. Run `node --test scripts/market-atlas.test.mjs` after dataset or indicator changes. The case selection is educational and retrospective, not a statistical sample or investment recommendation.

### Technical indicator gallery

The primary entry point is now the four-method gallery. Each tile previews the same case with default parameters. Selecting a method preserves the case, observation window, and reveal state. The chart offers per-method sliders, reset, matching-date price and indicator readouts, definitions, equations, interpretation, limitations, and primary-source references. Case selection is also available directly above the chart. Japanese and English are supported throughout.

- `methods.mjs` contains bilingual method descriptions and parameter bounds. MACD is the default. URLs preserve `indicator`, active method parameters, language, and the case hash; old case links still work.
- `indicators.mjs` implements SMA-seeded EMA, MACD and signal/histogram, Wilder RSI, and population-standard-deviation Bollinger Bands. Both flat RSI gains/losses are defined as 50. EMA and RSI use finite historical initialization, so values can differ from services using longer histories.
- `chart.mjs` renders price overlays and separate aligned oscillator panes (fixed 0–100 for RSI). All displayed calculations and scales use only data visible up to the observation date unless the outcome is revealed. SMA, EMA, MACD, RSI, and band calculations use trailing data only.

Example: `/market-chart-atlas/?lang=ja&indicator=macd&fast=12&slow=26&signal=9#nvda-2023`. Indicator definitions link to Fidelity’s official indicator guide and John Bollinger’s band rules. Refreshing the historical dataset does not change the indicator definitions.

## Photographs

`photographs/` is Hiroshi Koyama’s bilingual photography portfolio, led by twenty-seven selected photographs across nature, light, architecture and an observatory. The compact homepage presents the author, one selected photograph and four direct entry points: articles, learning/research, books and photographs. Series links to the existing 2007–2008 American travel collection at `photographs/america/` and three additional collections approved for publication on 2026-11-22:

- `photographs/washington/`: 25 photographs of Washington, D.C. and nearby in 2008, with chapters on night scenes, monuments, street details and waterside seasons.
- `photographs/nature-and-scenes/`: 25 photographs from 2005–2026, with chapters on sky and light, flowers and foliage, living creatures, cities and waterfronts.
- `photographs/journeys-and-discoveries/`: 48 photographs from 2001–2024, in six chapters: space and observing, Nordic castles, city streets, mountains and railways, living creatures, and seasonal light.

Each new collection has a whitelisted bilingual `catalog.json`, static Japanese `index.html`, JPEG viewing copies capped at 1600px/800px, and shared `photographs/collections.css` and `collections.js`. Smaller archive copies retain their saved dimensions, and responsive `srcset` entries use unique widths. The complete photographs remain visible without JavaScript. Dates are camera-recorded dates, without an inferred timezone conversion. The original selection IDs are retained as stable image and anchor names (`w01`–`w24`, `n01`–`n24`, `p01`–`p48`). When maintaining the static HTML, keep its captions, exposure records and image dimensions consistent with the catalog.

Default Japanese HTML includes every photograph, caption and expandable exposure record without JavaScript. `site.js` adds language switching and a keyboard-accessible image viewer (Escape to close, arrow keys to navigate). Images keep their original proportions, except for bounded presentation crops.

Public assets are resized, EXIF-free JPEG viewing copies. Public `catalog.json` files contain only whitelisted descriptive and camera fields; coordinates, HDD paths and complete EXIF stay outside this repository. Restrained tonal adjustments on earlier photographs are CSS display filters. AI-generated editing attempts were rejected and are not used. Original photographs stay untouched. The 96 additional photographs were approved by the photographer in two selections of 48; blurred, unidentifiable figures are permitted in those selections.

Preview `/photographs/?lang=ja`, `?lang=en`, `/photographs/america/`, `/photographs/washington/`, `/photographs/nature-and-scenes/`, and `/photographs/journeys-and-discoveries/`. No build step or external dependency is needed.


On 2026-12-04, two photographs were added to the selected work: **Sunrise between buildings** (2009-04-30, Nikon D40) and **Three goslings on the road** (2008-05-04, Nikon D2X). Both were matched to the photographer’s HDD originals. Viewing copies retain the original composition, with no tonal adjustment; metadata is stripped. The goslings use the photographer’s existing cropped JPEG, with its corresponding NEF preserved privately.

On 2026-12-06, six further approved photographs were added to the selected work: a flying gull, a circle of sky above columns, a heron in flight, a running fawn, a running gosling, and a rolling city road. All were checked against the privately archived JPEGs and available RAW files. Public viewing copies preserve the photographer’s saved compositions and tones, are capped at the saved dimensions or 1600px/800px, and exclude EXIF, XMP, IPTC and comments. Only the sRGB color profile is retained where present.

A further eleven approved photographs from the B selection were added on 2026-12-06: a gull facing the camera, an elephant beneath a rotunda, clouds above rippling water, a monochrome statue, bridge shadows, a country road, huddled goslings, a meadow cart, light between wooden columns, shoreline steps and a rocky outcrop at sea. The saved JPEG compositions and color or monochrome treatment are retained, with no upscaling. The selected work now contains 27 photographs.

## Licensing / ライセンス

Original implementation code: **MIT** ([LICENSE](LICENSE)). Text, figures, photographs, book material and data are **excluded** and follow separate terms; see [LICENSING.md](LICENSING.md) and [third-party notices](THIRD_PARTY_NOTICES.md). Public guide: https://koyamarium.github.io/rights/ .

## Upcoming works (published introductions, 2026-11-29)

The homepage's `#upcoming` section introduces three projects before the existing four portfolio categories. Japanese and English strings live in `home.js` and the default Japanese HTML. Detailed introductions:

- `/books/science-as-sport/`: forthcoming Japanese Kindle novel, synopsis and a short excerpt from the work in progress. The SVG is preview title artwork, explicitly not the final cover. The existing books generator retains its catalog entry and link.
- `/hoshisitter/`: HoshiSitter, a free iPhone release planned. Reuses the prepared introduction, development screenshots, the published 25-second YouTube Short and simplified seasons model. The hero, formation and winter screenshots switch between actual Japanese and English app captures with the page language. The homepage thumbnail switches too. The YouTube Short shows the Japanese app interface, as noted in the English caption. `release.js` keeps app downloads disabled while enabling visitor-initiated social draft composers for the public introduction. Nothing posts automatically.
- `/sotairon-trip/`: iPhone app in development. Synthetic demo screens and a constant-height/speed educational calculator. Its simplified calculation omits Earth rotation; it does not access location. The app screenshots are synthetic examples, not results from an actual flight.

`features.css` and `features.js` serve the novel and Sotairon Trip pages. All three introduction URLs are included in `sitemap-main.xml` and are indexable. The apps and novel remain in development; the introductions have no App Store link or invented release date. Portfolio and contact links use the current koyamarium identity. Preview assets contain no private app sources or full manuscript.

From this checkout, serve locally with `python3 -m http.server 4180 --bind 127.0.0.1` and open `http://127.0.0.1:4180/?lang=ja#upcoming`. Publication of these web announcements was authorized on 2026-11-29 and is independent of making either app or the novel available. Keep availability, screenshots and wording aligned with the intended release.

The homepage category is now **教材・アプリ / Learning & apps**. Its destination retains `/research/`; `/research/#apps` is the permanent apps index, showing HoshiSitter and Sotairon Trip side by side on desktop and stacked on mobile. Both detail pages link back to that section. The directory shares the homepage language strings, language-preserving links and screenshot localization.

## App privacy policies (2026-12-01)

Bilingual app privacy policies are published at `/sotairon-trip/privacy/` and `/hoshisitter/privacy/`, linked from each app introduction. Use `?lang=ja` or `?lang=en`; the default Japanese content is readable without JavaScript. They cover the current ad-free development builds (Sotairon Trip 0.1.3 and HoshiSitter 0.6.5), not a decision about advertising in the first release. Update the policy and store disclosures when data practices or SDKs change. `app-privacy.css` provides the shared policy layout and `features.js` handles the existing language controls. App code, private diagnostic logs and user save data are not included in these pages.

## YouTube Shorts on app introductions (2026-12-03)

`/hoshisitter/#shorts` and `/sotairon-trip/#shorts` feature the published 25-second Shorts, including the standard one-second silent koyamarium outro. Video IDs are `z53aPsUzJ0A` and `Dy01rTPAkcA` respectively. `youtube-shorts.js` upgrades local poster links to play buttons and creates a privacy-enhanced YouTube iframe only after a visitor activates one. The direct YouTube link and poster link work without JavaScript. Shared styling is in `youtube-shorts.css`; each page retains its own language switch and translates the preview copy and player title. The videos themselves remain Japanese. HoshiSitter shows only the YouTube Short; the former local video section and download link have been removed from the page. Its old `#film` anchor leads to the Short, and the original video asset is retained. Sotairon Trip identifies its demo data and AI-composed synthesized violin music.

Kitchen’s English homepage also includes the published 25-second narrated Short (`09AQt4BdXTk`) at `/kitchen/#shorts`, with its approved food-first poster. It uses the same click-to-load player and working static YouTube links. The shared player accepts English language tags such as `en-US` as well as `en`. The video is labeled as using AI and combines serving illustrations, ElevenLabs Lauren English narration, and the original piano-and-guitar cue.

## American kitchen photo diary (2026-12-04)

`/kitchen/america-2006-2008/` introduces 25 meal photographs and one kitchen photograph from Hiroshi Koyama’s life in America in 2006–2008. The English default matches Kitchen; `?lang=ja` and the language buttons provide Japanese. Captions, dates, image dimensions, and public camera fields are listed in `catalog.json`. Current recipes are linked separately from the historical photographs. The Kitchen homepage links to the diary.

The America collection now includes a six-photo **A kitchen and a table** chapter, bringing it to 13 photographs and extending its date range to 2006–2008. Its original seven photographs and anchors are retained. Both pages share the diary’s JPEG assets; viewing copies preserve composition, cap their longest side at 1600px without upscaling, and include 640px alternatives. EXIF, GPS, IPTC and source paths are excluded from public assets and catalogs. The unmodified HDD originals and the verified Desktop candidate collection remain private.

`/photographs/umd/` is a separate bilingual **Spring at UMD** series: 12 photographs from March–April 2007, linked from the portfolio and America collection. Selection is based on the named campus archive, the Memorial Chapel, the historical M flowerbed, and the capture sequence. Campus landmark names were checked against UMD’s official campus guide. The existing `p47` viewing files are reused; the other 11 photographs have new metadata-stripped viewing copies. The older mixed archive with inconsistent dates was excluded.

Food titles and comments in the American kitchen diary were reviewed photograph by photograph with the photographer on 2026-12-04. `color-balance.json` records individual sRGB display corrections for the 25 food photographs; `python3 scripts/build-kitchen-colors.py` regenerates the SVG definitions and shared CSS. Corrections apply to the diary, America gallery, their image viewers, and the Kitchen homepage teaser. Viewing JPEGs remain byte-identical; no generative image editing was used.

The photographer additionally identified and approved **Agedashi tofu (fried tofu in broth)** (2008-06-04) and **Kakiage soba (soba noodles with tempura)** (2007-10-09). The April 2007 meal of burdock, omelet and cod roe was excluded at the photographer’s request. The diary now contains 26 photographs including the kitchen.


## Japanese tea guide (2026-12-06)

The public Kitchen at https://koyamarium.github.io/kitchen/ now links to the English tea guide at `/kitchen/tea/`: six teas, brewing and food pairings, a matcha latte, and caffeine reference values with serving sizes, extraction conditions, and sources. GitHub Pages requires no ChatGPT sign-in. Existing recipes, videos, and the American kitchen diary are retained.

To refresh only the tea guide from its maintained build, run `python3 -B scripts/export-japanese-kitchen.py --source /path/to/kitchen/dist --target /path/to/this/checkout`. This copies only the tea HTML, CSS, and vector illustration, adds the homepage entry if absent, and updates the Kitchen sitemap. It does not replace existing recipes with an older Sites export. Keep caffeine serving sizes, extraction conditions, and source links together. Hosting credentials and private repository metadata are excluded.

On 2026-12-06, thirteen further approved photographs were published in series: three new photo stories (goslings, woodland light and street/Metro scenes), a three-photo gull chapter in Nature, light and city forms, a Shenandoah diptych in Journeys and discoveries, a close view of the night fountain in Washington and nearby, and a separate daily-life bookshop chapter in the renamed Spring and daily life at UMD. Existing public JPEGs are reused for context without duplicate copies. The selected-work portfolio remains at 27 photographs. The bookshop is limited to a 600px viewing copy; the mountain view has a narrow 4% right-edge trim. Saved compositions and color otherwise remain intact, and new public JPEGs exclude private embedded metadata.

On 2026-12-06, An instant in spray (DSC_5518) was added before the existing White water over stone (DSC_5519 / p26) in the mountain chapter of Journeys and discoveries. The equal-width diptych shows 1/1000 s, F2.8, ISO 320 beside 1/6 s, F22, ISO 100, with the fast exposure first on mobile. The travel collection now contains 51 photographs. The existing slow-exposure image is reused unchanged.

On 2026-12-06, three further approved series photographs were published. Street scenes and underground light now contains nine images, with a 1000px fisheye intersection after the opening flag and a small, unchanged-tone 900px night street as its epilogue. Journeys and discoveries now contains 52 images; the shaded tree and bench introduce the existing two Shenandoah photographs. Public viewing copies preserve the saved JPEG compositions and treatment, with private embedded metadata removed.

## Science Puzzle Lab introduction (2026-12-13)

`/science-puzzle-lab/` introduces six science-inspired puzzles for iPhone, still in development with no announced release date or App Store download link. The homepage upcoming works and `/research/#apps` link to the Japanese and English introduction. The page labels its screenshots as web-prototype development screens and explains fictional/forced reactions and the limits of the scientific models.

`/science-puzzle-lab/privacy/` contains the bilingual privacy policy. Both pages use the same operator and public contact as the other app introductions. The public folder contains only HTML, styles, language-switching JavaScript, the K icon and six screenshots; private game source, native builds, device information and verification records are excluded.


## The Living Pond (2026-12-17)

`/pond/` is a dependency-free Canvas artificial-life pond, linked directly from the homepage and the web works directory. Two species forage, flee, hunt, reproduce with small inherited variations, and return nutrients on death. Daylight changes food supply; a documented dormant egg bank prevents permanent extinction. Touch targets, safe-area spacing, bounded resolution and drawing at up to 30fps support mobile viewing.

`/pond/how-it-works/` explains the actual v0.1 rules, formulas, limits and local saving in Japanese, with a complete English explanation at `/pond/how-it-works/en/`. Its two interactive calculations use the same model functions as the pond. Portfolio links follow the selected language. The pond switches language in place with `?lang=ja` / `?lang=en`, preserving the current world and selected creature. Interface messages, accessibility labels, specimen notes, and calculation outputs are localized. Both pages have canonical URLs and sitemap entries. The pond is local to each browser; it has no shared server state, tracking or external runtime dependencies. Optional Auto BGM is composed and synthesized in the same page after pressing Play, using the existing `/bgm/engine.js` and AMY piano parameters. In-pond controls work in immersive view, follow Japanese/English, remember volume and mood, and stop music when the tab is hidden. Playback never starts automatically on returning or reloading. See `pond/README.md` for controls and maintenance. Run `node --test pond/ecosystem.test.mjs` for three one-hour fixed-step simulations and save/restore, validation, feeding and recovery checks.

## Shironeko Chief (2026-12-23)

`/shironeko/` introduces the original office-cat character and distributes eight
creator-supplied, transparent PNG images for personal X posts and replies, plus eight typography-first 128px Slack PNGs for personal and workplace emoji/reactions.
The page has individual downloads, a ZIP with terms, and optional secure-context
PNG clipboard copying and Slack emoji-name copying. Slack downloads include a separate ZIP with registration instructions and names. No X/Slack login, API access, automatic posting or analytics.
The Japanese page is linked from the bilingual homepage. The LINE edition is
awaiting review; update its status only after verifying the public purchase URL.
See `shironeko/README.md`, `shironeko/terms.txt`, and the item-specific exception
in `LICENSING.md`. All other site content retains its existing licensing scope.


## AFTER HOURS 3D basketball (2026-12-26)

`/basketball/` is a free, standalone browser game: free movement, automatic dribbling, shooting, dunks, steals, blocks and rebounds in half-court 1-on-1 against three CPU difficulty levels. First to 21 or the higher score after three minutes wins. Touch controls support portrait and landscape layouts; keyboard controls are WASD/arrows, Shift, J, Space and K. The game interface is Japanese. WebGL 2 is required. Android hardware has not been tested.

The single `basketball/index.html` embeds Three.js r170 with its full MIT license, procedural models/textures, game logic and non-musical Web Audio effects. It makes no external resource requests and can also be copied as an offline HTML file. The homepage and `/research/` link directly to it, with Japanese and English directory copy. No server, account or build is required by Pages.

Touch compatibility update (2026-12-26): movement controls are inset from Android WebView back/dismiss gesture edges, consume touch defaults and compatibility clicks, and reset on cancellation or capture loss. Visible touch interactions do not trigger focus-only auto-pause; background visibility still pauses play.

The game is now titled **ストリートバイバスケットボール (Street By Basketball)**. The street-level court includes sidewalks, road markings and trees. Sky, sunlight, window lights and floodlights follow the visitor’s local clock and refresh each minute, with brighter floodlit nights. No location access or external weather service is used.

The street court now has 24 instanced spectators with cheering gestures on baskets, plus an orange pebbled basketball with four dark panel seams and a printed mark. Crowd animation is limited to 24 updates per second for mobile devices.

Athlete update: the title is **STREET BY BASKETBALL**. More natural proportions, articulated hands and shoes, two-bone hand/foot placement, continuous crossover handling, and a gather/rise/rim-hang/landing dunk are rendered procedurally. A closer action camera and basket response emphasize dunks. Five cumulative successful player dunks, including practice, unlock five outfit choices; progress and selection are stored locally in the browser. Storage failures do not block play.

Camera/audio update: the default camera now follows closely behind the player, framing head, feet and dribbling ball; C cycles player, side and full-court views. Crowd murmur and nonverbal cheering were generated with Sound, normalized, and embedded as PCM WAV so the game remains one offline HTML file. Murmur loops during play, baskets and dunks trigger cheers, and mute/pause/backgrounding stops crowd playback. No music is included. Generation originals and continuation data are retained outside the public repository.

Dunk replay update: every successful player dunk records a bounded in-memory visual clip and automatically shows it from a rim-side orbit camera. Playback slows further around the impact; the match simulation and clock stay frozen, with no extra score events or wardrobe counts. Tap or Space skips; pause/backgrounding freezes playback. On the fifth dunk, the outfit unlock screen is deferred until the replay ends or is skipped. No video files or network recordings are created.

Replay close-up update: the rim-side camera smoothly pushes toward the player’s upper body, hands, ball and rim before impact, holds the tight angle through the slam, then eases back for the landing. Portrait framing is wider to retain the full ring. Projection checks cover central and lateral dunk approaches across portrait, landscape and desktop sizes.

Layup update: a separate LAYUP button (or L key) starts a two-step gather, one-foot rise and one-handed soft finish inside 3.25m. The button highlights when in range. SHOOT/J retains the charged jump shot; DUNK/Space retains the dunk. Left/right approaches choose the hand and knee pose. The released ball uses ordinary projectile/rim/block physics, with defender pressure affecting accuracy. Layups count as two points and field-goal attempts, but do not advance the dunk wardrobe or trigger dunk replays. CPU alternates suitable layups and dunks.

Opponent pace adjustment: CPU base speeds are now 2.15/2.40/2.65 m/s for Rookie/Pro/All Star, with a 1.25× sprint multiplier. At the default Pro level, normal movement is about 30% slower and sprinting about 44% slower than the previous CPU. Player speed is unchanged.

Team/scouting update: 3 ON 3 adds six simulated athletes with team scoring, off-ball spacing, man defense, passing/interceptions, rebounds and control switching. PASS/F sends the ball to a teammate and transfers control on reception; on defense it switches the controlled player, and off-ball on offense it calls for a pass. B switches separately. Passes preserve clearance and consume the shared shot clock. The match uses the existing 21-point/three-minute house rules. Both 1 ON 1 and free practice remain available. Mobile team mode includes a minimap; close dunk replays follow whichever home player the user controlled.

PLAYER SCOUT is a free unlimited local collection of 12 original fictional characters, with single and ten pulls (N 55%, R 30%, SR 12%, SSR 3%), duplicate counts and a saved three-player lineup. The first slot plays in solo modes; all three play in team mode. Names, numbers and hair colors change, and profile ratings supply small real bonuses to controlled movement, shot precision and stamina recovery. No purchases, accounts, currencies or external requests are added. Wardrobe colors apply to the home team. Collection key: streetby-scout-v1.

Dedicated lineup update: TEAM LINEUP is directly available from the title, header people icon, pause menu and scouting panel. Three large starter slots, the owned-player collection and team-average ratings make selection explicit. Equipping a current starter swaps slots rather than duplicating the character. The selected trio stays visible in the footer, saves using the existing collection key and can launch a 3 ON 3 match directly. In-match editing pauses and then resumes the existing game.

Adaptive opponent update: the default Omakase/AUTO option tunes the enemy in solo and team games from score margin and the user's own shot attempts/makes. A bounded six-observation window is sampled only at check-ball/serve boundaries, after a 12-second warmup and at least ten seconds between observations. Each increase is capped at 0.12 on the 0–2 internal scale, with faster downward correction and a balanced-match dead zone. Teammate baskets without human attempts cannot raise the challenge. Tuning affects enemy pace (within the existing slow cap), shot selection/precision, guarding, steals and blocks; home AI stays at a stable level. Scores and released trajectories are not rewritten. Manual levels and practice remain available. Completed runs of at least 15 seconds retain separate solo/team opponent levels in streetby-adaptive-v1; the next start softens toward the initial gentle level.

Home lineup shortcut: a prominent full-width Japanese “Edit team” card appears on the home/title screen above the opponent settings and match buttons. It previews all three selected players and their numbers in the current uniform color, updates immediately after lineup or wardrobe edits, and opens the existing editor. Compact portrait/landscape layouts keep the edit and play controls visible.

Dragon court mural: an original gold/jade coiled dragon is painted into the existing court texture at startup, with tapered scales, a dorsal crest, four clawed legs, horns, fangs and whiskers. Regulation markings are painted over the mural for readability, while the floor wordmark moves below the artwork. The procedural design adds no downloads, image assets, per-frame geometry or extra rendering passes.

Contextual spectator reactions: sustained defense triggers a short nonverbal cheer and DEFENSE text, with an 18-second cooldown and a minimum gap after scoring reactions. A confirmed perfect-release basket displays PERFECT and uses a stronger, longer cheer; other baskets retain their existing reactions. Shared mute, pause and background behavior still stop audio. These reactions reuse the existing nonverbal spectator WAV; recorded spoken phrases are not included.

Home credit: “produced by Kohei” appears at the lower right of the home screen in desktop and mobile layouts. It hides during play.

Original avatars: LUMEN, KITE, EMBER, PEBBLE and TIDAL are immediately selectable in the home team editor. They were independently redesigned as fictional characters: mint spikes and visor, silver crest, coral twin buns and freckles, lavender cloud hair and headphones, blue swept hair. Names, jersey numbers, face proportions, builds, colors and arcade ratings are original designs. The 3D preview reuses the game renderer; selected trios work in solo/practice/3v3. Retired profile IDs in saved lineups migrate to available original characters, while collected players and draw counts are preserved. No real-player names, likeness profiles or league branding remain in the current game.

Making-of article: `/basketball/making-of/` tells the parent/child-and-AI development story through 24 edited prompt quotations (source prompts 1, 2, 5–26), with recorded Japanese times. Requested omissions 3, 4 and 27 onward stay out of the article. Original conversation sources stay private and unchanged. A home-only “息子とAIのゲーム制作記” link opens the article in a separate tab; the article links back to play.


## Post Singularity — project page and browser prototype

`/post-singularity/` introduces the independent work in Japanese and English, links to the Japanese browser prototype 05.1 at `play/`, and presents the complete Japanese and English concept-paper draft 0.3 at `concept-paper/` and `concept-paper/en/`. The iPhone app is explicitly at the concept/preparation stage; there is no App Store link or invented release date. The phone-shaped image is labeled as a browser screenshot.

Source templates and the two build scripts are maintained with the game prototype. The separate local project handoff records their location. Build only the public whitelist with `build-site.py --output /path/to/checkout/post-singularity`. Integrate entry points with `integrate-site.py --website /path/to/checkout`. These scripts do not commit, push, or deploy. Keep personal prompts, save files, internal reviews and local handoff notes outside the website.

The game opens with about 245 KB of HTML and loads the necessary scene photos separately. The web edition uses the same game model and UI sources as the portable prototype, with scene images loaded separately. Background art is original AI-generated imagery. Feelings remain local observational records, separate from in-game political utterances. Neither the page nor the prototype collects external research submissions or uses a microphone or ad SDK. The existing public contact email opens the visitor's email app only.

The 30-second vertical concept film uses the project’s generated background art and an original Ambient track rendered with koyamarium Auto BGM. It plays only on request; the MP4 is also downloadable. The iPhone edition remains an announcement, not a released app.
