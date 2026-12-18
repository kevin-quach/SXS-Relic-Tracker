# Relic Tools: project notes

A static Vite + Vue 3 + Pinia + Tailwind v4 site of trackers for relics in the gacha game **Sword x Staff**. See README.md for setup, structure and how-tos.

## Glossary (use these words in code, UI text and docs)

- **Relic series**: a gacha pool of relics, such as Sylvan Relics, Machina Trove or Ukiyo Tales. In code it's a "series": an entry in `src/data/series.json`, matched to the game by its `pools` ids. Say "relic series" in UI text and docs, not "gacha series", "set" or "pool".
- **Shared relic series**: a series that holds only the mythic sets whose relics come from two regions' pools, e.g. "Shared mythic sets" (Verdantglade + Cinder Ridge). It has set rows only.
- **Region**: a map (Verdantglade, Cinder Ridge, Aqualis, Loong Haven, Aethyris, Harpadia, Ignis, Aeperis). It's a card whose header is its banner, with its relic series cards inside (`src/data/regions.json`).
- **Relic**: one item in a relic series. Quality is **Mythic** (game code `Gold`), **Legendary** (`Orange`) or **Epic** (`Purple`). Its effect is the stat the tracker counts. It also has an element stat (Affinity/Aegis), which the tracker doesn't count.
- **Relic set** (or just **set**): 4 relics. A set gives bonuses when **complete**, when all four are **3-star**, and when all four are **awakened**. These are the set rows: `ms`/`m3`/`ma` (mythic), `ls`/`l3`/`la` (legendary), `e3` (epic).
- **Row type**: a row in a relic series card (`src/data/row-types.json`). `kind: "relic"` means one box per relic, and stars apply. `kind: "set"` means one box per set bonus. `quality` is the rarity it's grouped under.
- **Box / tick**: one relic or set bonus the player owns. UI text says **collected** for relics and set bonuses alike ("Relics collected", "Collected" in the set popover), never "ticked", "owned" or "completed"; set boxes are **set bonuses**. Code keeps `tick`. Tick key: `series-row-stat-index`, e.g. `syl-m-cr-0`.
- **Stars**: 0★–5★, then **awakened** (stored as 6). They multiply a relic's value: ×1.2, ×1.4, ×1.6, ×1.8, ×2 and ×4. Only relic rows have stars.
- **Special stats**: the 9 stats tracked (`src/data/stats.json`): crit rate, crit DMG, crit RES, accuracy, block, block efficiency, DMG boost, DMG RES, healing boost. Not tracked: Effect Hit Rate, Effect RES, ATK/DEF/HP/SPD (flat or %), and element stats.
- **Switch on a relic series card** (no visible label; stored as "counted"): whether a relic series adds to the totals; stored in state `x`. "Disabled" relic series are those switched off. "Hide disabled" in the Filter menu folds away their rows; their card header (name and switch) and region banners always stay.
- **Filter menu**: the toolbar's Filter button (also quick toolbar and phone menu) opens Hide disabled, the element filter (Wind, Fire, Water, Light, Dark; only boxes of picked elements show, none picked shows all) and Reset filters. View only (totals don't change), remembered per browser (`hide-disabled-series`, `element-filter`).
- **Region banner (folding a region)**: selecting the banner (the whole banner is a button; it brightens on hover with a mouse) slides the relic series under it shut, or slides them open and scrolls the region in below the totals card (view only, doesn't change the totals); remembered per browser in localStorage `hidden-regions`, not in progress or export codes.
- **One-click ticking** (mouse): a click on a box ticks it and then steps its stars (off → 0★ … → awakened → off; sets toggle). A right-click steps back (one star down, then off; nothing on an unticked box). Hover opens the popover.
- **Relic sheet** (touch): a tap on a box only opens its details as a sheet at the bottom of the screen (Google Maps style; the popover with `tip.sheet`). Collecting (the **Collected** button) and stars happen there, so a stray tap changes nothing. The page stays usable behind it; it closes on a drag down, its close button, Escape or a tap elsewhere.
- **Cards / Table view**: how relic series show (toolbar switch, per-browser `series-view`). Table: rows × the 9 stats as aligned columns; wide screens (900px+) only, cards below that.
- **Phone menu / Toolbar drawer**: under 640px the page has no toolbar. **Menu** is the header's hamburger (the pages and the theme), which comes back on any scroll up. **Toolbar** is a floating button at the bottom right (a drawer with everything the toolbar has, the totals card's view and How to use; a badge shows the active filter count); like Gmail's Compose, it shows its label after a scroll up and shrinks to its icon while scrolling down. No bottom bar. Drawers close by dragging them right. Stats in the totals card are sized so about 3½ (Full) or 4½ (Condensed) show before dragging.
- **How to use**: the instructions (`UsageHint.vue`), in a help card opened from the "How to use" button above the page title (hover or click), and in the phone menu.
- **Admin page / Settings**: Settings (box counts, stat values) is admin-only: shown only at `/#/admin` after a password (`src/admin.config.js`, a SHA-256 hash; client-side, not real security). **Reset** (toolbar, for everyone; confirmed by typing RESET) goes back to a fresh server: no ticks or stars, set bonuses on, only `startRegions` (defaults.json: Verdantglade, Cinder Ridge) switched on and shown. A new visitor starts the same way.
- **Stat totals card / stat details**: the card of totals at the top (Full, Condensed or Hidden, chosen in the toolbar; on phones one row dragged sideways). Selecting a stat opens its details: a centred modal with every relic and set that counts toward that stat, grouped by rarity.

## Data rules

- **Purrwikimania (https://www.purrwikimania.com/relics) is the source of truth.** `npm run import:relics` syncs `series.json` (names, rows, counts, and new relic series), `defaults.json` `statValues`, `relics.json` and the icons in `public/relics/`. Don't edit those by hand. Use `npm run import:relics -- --check` to compare against the wiki; `npm test` fails if they drift.
- Hand-edited: `regions.json` (banner colour and picture), `banners.json` (shared banner pictures), and a series' `id`, `region` and `note`.
- No legacy or backwards compatibility is needed; keep the code lean.

## Conventions

- Data in `src/data/`, pure logic in `src/core/` (unit tested), wiring in `src/stores/tracker.js`, markup in components.
- Icons: Font Awesome, registered in `src/icons.js`; use `<FaIcon icon="…" />`.
- Styling: only theme tokens from `src/css/app.css` (no hex, `white`/`black` or new colours in components); the palette comes from the hue and `--saturation` knobs there. Sharp corners: `rounded-card` / `rounded-ctl` / `rounded-xs`, no pills. Reuse `pressed`, `eyebrow`, `card`, `SegmentedControl`, `BaseButton`, `IconButton` instead of repeating class strings.
- Browser storage keys all start with `relic-`: name them through `storageKey()` (`src/core/storage/keys.js`); `usePersistentRef('icon-size')` saves `relic-icon-size`.
- Checks: `npm test`, `npm run build`. The app is served with `npm run preview` (http://localhost:4173).
