# Relic Tools

A small site of relic trackers:
- **Special Stat Summary:** a checklist for relic collections that tracks the special stats relics give: crit rate, crit DMG, crit RES, accuracy, block, block efficiency, DMG boost, DMG RES and healing boost. Relics and set bonuses of other stats (ATK, DEF, HP, SPD, Effect Hit Rate, Effect RES …) aren't tracked. Tick the relics and set bonuses you own, and the bar at the top shows the obtained, missing and total percentage of every stat.
- **Collection Tracker** (`/#/collection`, first in the menu; `/#/stars` redirects to it): every relic in the game (about 1,400, Rare and event ones included) in one sortable, searchable table with pages, each with its star rating. Values follow your relic level and season level, conditional relics counted with their condition maxed out. Stars are the same record as the Special Stat Summary's.

It builds to a static site, so it needs no server. Relic names, details and icons come from [Purrwikimania](https://www.purrwikimania.com/relics).

The game's terms (relic series, regions, sets, stars …) and how they map to the code are in the glossary in [CLAUDE.md](CLAUDE.md). A **relic series** is one gacha pool of relics, such as Sylvan Relics; the code calls it a "series".

**Counting and hiding relic series:** whether a relic series counts toward the base totals follows Server progress (below), and collecting in one switches it on; cards have no switch of their own (a switched-off one's card says **Not unlocked**). The start regions' relic series (shared ones between them too) always count (`switchable` in `core/model.js`; saved progress and export codes can't switch them off). A server unlocks relic series in one line: the start regions (`startRegions` in defaults.json) from the start, then region by region in map order (regions.json order is the unlock order), each region's relic series in series.json order. So the Tracking menu's **Server progress** is one choice (`progressLine`, `serverProgress` and `setServerProgress` in `core/model.js`): a native select (`ui/NativeSelect.vue`, so phones get their own picker) grouped by region, with **Start regions only** first and then every later relic series ("Loong Haven · Celestial Crafts"). Picking one switches on everything up to it and switches off everything after, so jumping ahead fills in the earlier regions and going back locks the later ones. A relic series shared by two regions counts once both are reached (its relics come from both pools). Each season opens one region, in map order after the start regions, so a region's season is worked out rather than stored (`regionSeason`: Aqualis is Season 1, Aeperis Season 6; start regions have none), and the select's groups are "Season 1 · Aqualis" and so on. Under the select, the regions in map order (`regionStatus`): **S1**, **S2** … (a lock for a start region: always unlocked), the region's name, and a square per relic series, filled when it's on. Screen readers hear it in full ("Season 1: Aqualis, locked"). A later region's squares also set the progress, like a star rating: selecting one unlocks up to its relic series (and locks what's after), and selecting the latest unlocked one again steps back one. Hovering one (or focusing it with the keyboard; not on touch) previews that on every region: what it would unlock gets a light fill, what it would lock fades. Each is a button bigger than its square (24px, 32px in the drawer); a start region's squares are just shown. Relic series off that line (from an export code made elsewhere) make it **Custom** until a point is picked. Collecting a box (or picking its stars) in a switched-off relic series unlocks everything up to it on the line (a shared one: up to the first relic series of each of its regions), plus shared relic series newly reached (`collect` in `core/model.js`), since what you have counts; it never switches anything off. Selecting a region's banner (the whole banner is a button, with a chevron at its right end that turns with it) folds the relic series under it away or brings them back, without changing the totals; with a mouse the banner brightens a little on hover. Regions the server hasn't reached yet (`isUnlocked` in `core/model.js`, `store.isRegionUnlocked`) come last, under a dashed line across the whole page with **Not yet unlocked** in its middle, and the page below that line is slightly darker (`--color-locked`; full width through `BLEED` in `SeriesList.vue`, with `overflow-x: clip` on body so it can't scroll sideways). Nothing there is a button, so it marks where your server's progress ends. Their banners start folded: unlocking a region (by Server progress or by collecting; `changeUnlocks` in the store) opens its banner, and locking one folds it; a banner that was already unlocked keeps whatever fold you gave it. The page is one flat list (`items` in `SeriesList.vue`, the line an item in it), so a region crossing the line is moved rather than rebuilt and its banner slides open or shut; nothing else is animated. When collecting unlocks regions, a toast names them ("Unlocked Aqualis, Loong Haven and Aethyris") with an **Undo** button (`collectWithUndo` in the store, on `changeUnlocks`, which returns the banners it unlocked): Undo puts back that box as it was and the switched-off relic series from before, so the regions fold away under the line again, and leaves anything done since alone. The toolbar's **Filter** menu (`FilterPanel.vue` in a `ui/DropdownMenu.vue`; also in the quick toolbar and the phone menu) has **Missing only** (`hideCollected` in code; only what you're missing shows: collected boxes hide, and rows and relic series left empty fold away; boxes collected while it's on stay, `kept` in the store, until it's switched off and on, so stars can still be added and the details stay open; `collectedHidden` / `visibleRows` in `core/model.js`; with an element picked it's what an elemental summon can still give you), an **element filter** (All, then Light, Dark, Wind, Water, Fire in `ELEMENTS` order, three to a row; in every filter the option chips are all one size, and one left over on the last row doesn't stretch (`ChipFilter`): pick elements to show only relics and sets of those; All, pressed when none is picked, shows all; rows and relic series left empty fold away; edit mode ignores it; `boxShown` / `visibleRows` in `core/model.js`), a **rarity filter** below it (All, Mythic, Legendary, Epic in `QUALITIES` order, two to a row: whole rows of the picked rarities show, relic and set rows alike; `qualities` in `visibleRows`), a **Stats** filter (All, then the quick picks **Offense** (Crit Rate, Crit DMG, Accuracy, DMG Boost) and **Survival** (Crit RES, Block, Block Efficiency, DMG RES), from each stat's `group` in stats.json (`STAT_GROUPS`; Healing Boost is in neither), two to a row like the stats, then a divider line and one chip per stat in stats.json order: only the picked stats show, in the base totals card, the cards and the table (`store.statsShown`, `stats` in `visibleRows`), so a DPS can pick Offense; it counts once in the Filter badge), and **Reset filters**. The toolbar's and quick toolbar's Filter dropdowns are twice as wide (`wide` in `tools.js`, `DropdownMenu`'s `wide`), and there the panel is two columns: Missing only, Elements and Rarity on the left, Stats on the right, Reset across the bottom. It's a container query (`@lg`, 32rem), so the Settings drawer, which is narrower, keeps one column. Filters are remembered, so while any is on the **active filters bar** (`ActiveFilters.vue`, under the base totals card; not in edit mode) shows them on every visit: "Filters", then a chip per filter (Missing only, each element with its icon, each rarity with its colour, and each stat by name, not its quick pick's name), each with a × to remove it, then "Base totals still count everything." (they're account-wide, while card counts follow the filters) and Reset filters. A relic series card's count ("12 / 40", `seriesProgress` in `core/model.js`) counts only what the element, rarity and Stats filters show, so having everything you can see reads as done; Missing only doesn't change it (it would always read 0). Filters are view only: the totals don't change. The Filter button's badge counts the filters that are on (`store.activeFilters`). To add a filter: its state and its part of `activeFilters` / `resetFilters` in the store, and a section in `FilterPanel.vue`.

## Stack

| Part | What it does | Package |
| --- | --- | --- |
| [Vite](https://vite.dev) 8 | Dev server (`npm run dev`), production build (`npm run build`) and preview (`npm run preview`). Config in `vite.config.js`. | `vite`, `@vitejs/plugin-vue` |
| [Vue 3](https://vuejs.org) | UI, as single-file components (`.vue`, `<script setup>`). | `vue` |
| [Vue Router](https://router.vuejs.org) 5 | Pages and the main navigation (hash URLs, e.g. `/#/collection`). | `vue-router` |
| [Pinia](https://pinia.vuejs.org) 4 | The tracker's state store (`src/stores/`). | `pinia` |
| [Tailwind CSS](https://tailwindcss.com) v4 | Styling. Loaded through its Vite plugin; no `tailwind.config.js`, the theme lives in `src/css/app.css`. | `tailwindcss`, `@tailwindcss/vite` |
| [Font Awesome](https://fontawesome.com) 7 (free, solid) | Icons, used as `<FaIcon icon="check" />`. Only icons registered in `src/icons.js` are bundled. | `@fortawesome/fontawesome-svg-core`, `@fortawesome/free-solid-svg-icons`, `@fortawesome/vue-fontawesome` |
| [Fontsource](https://fontsource.org) | Self-hosted fonts: Barlow (text), Spectral (headings), IBM Plex Mono (numbers). | `@fontsource/barlow`, `@fontsource/spectral`, `@fontsource/ibm-plex-mono` |
| [unplugin-fonts](https://github.com/stafyniaksacha/unplugin-fonts) | Turns the Fontsource files (latin only) into `@font-face` rules and `<link rel="preload">` tags in the page's `<head>` (set up in `vite.config.js`), so fonts download with the HTML instead of after the JavaScript; each also gets a size-matched system fallback (`"Barlow fallback"` …, in the `--font-*` stacks). To add a weight, add its file to the family's list there. | `unplugin-fonts` (dev) |
| [Vitest](https://vitest.dev) 5 | Unit tests for the pure logic in `src/core/` (`npm test`). | `vitest` |

Plain JavaScript (ES modules) with JSDoc comments; no TypeScript. Data lives in JSON files in `src/data/` and is bundled at build time.

---

## Install

**You need:** [Node.js](https://nodejs.org) 20 or newer, which includes npm.
- **Windows:** install the LTS version from nodejs.org, then open a new terminal (PowerShell, or the terminal in VS Code).
- **macOS:** use nodejs.org or `brew install node`.

Then run these commands in the project folder:

```bash
npm install        # once: downloads the dependencies into node_modules/
npm run dev        # starts the dev server at http://localhost:5173 and reloads on every save
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built `dist/` at http://localhost:4173 so you can check it |
| `npm test` | Runs all the unit tests once |
| `npm run test:tracker` | Only the tracker's tests (`tests/tracker/`): when working on the tracker |
| `npm run test:share` | Only Share's tests (`tests/share/`): when working on Share |
| `npm run test:watch` | Reruns the tests as you edit |
| `npm run import:relics` | Syncs series, box counts, default values, relic details and icons with Purrwikimania (see [Game data comes from the wiki](#game-data-comes-from-the-wiki)) |
| `npm run import:relics -- --check` | Only reports where our data differs from the wiki |

**Recommended for VS Code:** the *Vue (Official)* extension, plus the *Vue.js devtools* browser extension for inspecting the store while the app runs.

## Deploy

Run `npm run build`, then upload the **contents** of `dist/` to any static host: Netlify, Cloudflare Pages, GitHub Pages, or a plain web server. Asset paths are relative (`base: './'` in `vite.config.js`) and pages use hash URLs (`/#/collection`), so it works from a sub-folder such as `https://you.github.io/relics/` with no server setup.

**GitHub Pages:** `.github/workflows/deploy.yml` builds and publishes the site on every push to `main` (it runs `npm test` first and stops if a test fails). One-time setup: in the repo's Settings → Pages, set **Source** to **GitHub Actions**. The site is then at `https://<user>.github.io/<repo>/`. Progress is saved in the browser per site address, so moving from another host starts fresh there (use Export / import to carry it over).

---

## How it's organised

```
src/
  data/            What the game has. Edit these to change the tracker's content.
    stats.json         the 9 special stats, in display order, with their Stats filter quick pick (`group`: Offense / Survival)
    row-types.json     the kinds of row (Mythic, Complete set, 3-star …), in display order
    defaults.json      what a new visitor starts with: settings + default % per relic and set bonus
    regions.json       the regions (Verdantglade, Cinder Ridge …) with their banner colour and picture
    banners.json       pictures for shared banners (two regions)
    series.json        every relic series: name, region(s), game relic pools, rows, box counts
    relics.json        GENERATED: the relic or set behind each box, with its details (don't edit)
    catalog.json       GENERATED: every relic, with its value curves, season bonuses and star tables, for the Relic Star
                       Tracker (loaded only by that page; don't edit)
    index.js           loads the JSON and builds lookups

  core/            Pure logic: no Vue, no DOM, unit-tested.
    model.js           counts, values, tick keys, totals, which rows are visible
    state.js           turning state into JSON and back, dropping anything invalid
    format.js          percent and star-level wording
    codec.js           export / import codes
    share/             Share: codec.js (share links, S1.…), snapshot.js (a shared collection as plain data)
    collection/        Collection Tracker: value.js (a relic's value at your levels and stars, as the wiki works it out),
                       table.js (rows, search, filters, sorting, pages)
    storage/           where progress is saved (localStorage today)

  stores/tracker.js  The Pinia store for the stat tracker: state, view flags, actions.

  router.js          The pages, and the main navigation built from them
  pages/             One component per page
    RelicStatsPage.vue   Special Stat Summary
    CollectionPage.vue   Collection Tracker
    SharePage.vue        a shared relic collection, read-only (/#/share/<code>)

  components/        Vue components. They read the store and call its actions; no logic.
    layout/          AppSidebar (the dashboard's sidebar, from 1024px: SiteLogo, PageLinks with RegionNav nested,
                     ThemeToggle; nav.js its row styles), SiteHeader (below 1024px: hamburger + logo), MobileMenu
                     (the sidebar in a drawer, below 1024px), SiteFooter, PageHeader
    relic-stats/     The tracker: ToolBar, QuickToolbar and TrackerMenu (the Settings drawer) list the same
                     menus and actions from tools.js (TrackingPanel, ViewPanel, FilterPanel; Export / import,
                     Reset, Admin settings). TotalsBar, StatTotal, StatDetails; SeriesList, RegionHeading,
                     SeriesGroup, SeriesRow / SeriesTable, StatCell, StatBox (one box: RelicTick or a plain
                     TickBox; its look is RelicFace), RelicImage, RelicPopover; ExportModal, ResetModal,
                     SettingsDrawer
    share/           Share: ShareModal (on the tracker), ShareSnapshot, ShareBox, ShareMeter (the share page)
    collection/      Collection Tracker: CollectionSummary (collected per relic series and rarity), StarControls
                     (levels, search, filters), StarBulkBar (bulk edit's actions), StarTable, StarRow (a row, or a card on
                     phones), StarCollect (a relic's icon and Collected / Uncollected, which collects it), StarPager
    admin/           AdminLogin (the password prompt on /#/admin)
    ui/              Generic pieces: BaseButton, IconButton (+ HoverLabel), CloseButton, ToggleSwitch,
                     SegmentedControl, ChipFilter, FieldGroup (a setting's name, hint and controls), TickBox,
                     NumberInput, SideDrawer, CenterModal, DropdownMenu, HelpTip, PopoverArrow, FadeTransition,
                     QualityBadge, ColorSwatch, ElementIcon, StarIcon, ToastHost, WipBadge

  composables/     media.js (breakpoints as live refs: mobile, wide, sidebar, hasTouch; reducedMotion, EASE_OUT),
                   useTheme (light/dark), useInView (is an element on screen),
                   usePersistentRef (a small preference saved in localStorage),
                   useModalDialog / useDismiss (opening a <dialog>; closing a menu on a press outside or Escape),
                   useDragDismiss / useDragScroll (drag a drawer or sheet shut; drag the totals sideways),
                   useRelicTip (the one relic popover on the page),
                   useSeriesJump (the popover's "From" link to a relic series card),
                   useTrackerView (what the relic details read: the tracker, or a share, read-only)
  icons.js         the Font Awesome icons the site uses (only these are bundled)
  css/app.css      Tailwind import, design tokens (colours, fonts), small component styles
public/
  relics/          relic icons, <relic id>.webp (downloaded by the import script)
  backgrounds/     region banner pictures, .webp (named in regions.json and banners.json)
  icons/           element icons, <element>.svg (e.g. wind.svg): shapes only, coloured by --element-* in app.css
                   star.svg (gold) and immortal_star.svg (prismatic, awakened): ui/StarIcon.vue
art/
  backgrounds/     the full-size originals (.png) the banner .webp files are made from: kept in git to re-export
                   from, outside public/ so they aren't copied into the built site
  stickers/        images not used by the site yet, kept out of the build
scripts/
  import-relics.mjs  syncs game data and icons with Purrwikimania (npm run import:relics)
tests/
  tracker/         Vitest unit tests for the tracker's core/ and the relic data (npm run test:tracker)
  share/           Vitest unit tests for core/share/ (npm run test:share)
  helpers/         a small made-up data set for tests
```

The rule that keeps it easy to change: **data in `data/`, logic in `core/`, wiring in the store, markup in components.**

### Saved state

Progress is one object (see `TrackerState` in `src/core/model.js`):

| Field | Meaning | Key format |
| --- | --- | --- |
| `on` | ticked boxes | `series-row-stat-index`, e.g. `syl-m-cr-0` |
| `n` | edited box counts | `series-row-stat` |
| `v` | edited stat values | `row-stat`, e.g. `m-cr`, `l3-db` |
| `st` | star level of ticked relics: 1–5, 6 = awakened (0★ is left out) | same as `on` |
| `x` | relic series left out of the totals (not unlocked) | series id |
| `sb` | whether set bonuses count | |
| `r` | collected relics with no box (Collection Tracker): star level 0–6, 0 = collected without stars | relic id, e.g. `61405` |

View settings (`editMode`, `exportOpen`) live in the store and are not saved. `hideCollected` ("Missing only", `hide-collected`), `elementFilter` (picked elements, `element-filter`), `qualityFilter` (picked rarities, `quality-filter`), `statFilter` (picked stats, `stat-filter`), `hiddenRegions` (region banners whose relic series are folded away, `hidden-regions`) and `foldedSeries` (relic series cards folded to their header by selecting it, `folded-series`) are per-browser preferences in localStorage, not part of progress or export codes. So is how the base totals card shows (`totals-mode`: Full, Condensed or Hidden), chosen in the View menu (the toolbar's, the quick toolbar's, or the drawer's View section); the card itself has no controls. The toolbar's View "?" and How to use say the totals are base values at 0★ and the green +% is the extra from stars. Hovering a relic or set (or showing it in the relic sheet) lights up the stat total it counts toward, and a total that changes counts to its new value (`composables/useCountUp.js`, one decimal on the way) with its bar, both green going up and red going down. The stat details modal counts its figures the same way, without the colours. The relic popover keeps clear of the totals card above its box where it can (`usePopoverPlacement`). From 900px it's laid out like the relic series tables (a `w-32` "Base totals" column, then the stats in equal columns, names wrapping onto two lines), so each total sits above its column. With more stats than fit (`store.tableFits`: at most `MAX_STAT_COLS`, all 9, each at least `STAT_COL_MIN_PX`, beside the sidebar from 1024px), the columns are sized so as many as fit and a half fill the row, the next one peeking in (`statColPx`) and are dragged sideways together with every table (`useDragScroll`'s `shared` option: moving one row moves the others), "Base totals" and the tables' row names staying put; under 900px each stat has a faint chevron to show it opens its details. So is the icon size (View menu) (`icon-size`: Small, Medium (default, 44px) or Large), set as `data-icon-size` on `<html>`, which picks `--relic-box` in `app.css`. So is the relic series view (`series-view`: List, the default, or Table), and where a relic's details show on hover (`popover-place`: Next to relic, the default, or Bottom right; mouse only). A card row (`SeriesRow.vue`) has no background colour and a neutral strip down its left edge with its name in uppercase in its rarity colour (`QUALITY_COLORS`, mixed with ink for contrast), set rows included (just "Complete set", "3-star" or "Awakened": the colour says the rarity): written vertically in a narrow strip below 1024px (`lg`), across in a 128px strip from there. Table view's first column is the same strip. On phones (under 640px) its stats are stacked one per line with the names in a narrow fixed-width column (Healing Boost and Block Efficiency wrap onto two lines) so the boxes line up close to them. Table view (`SeriesTable.vue`) shows each relic series as a table with the stats shown as columns, in the same order everywhere so they line up down the page; it reuses `StatCell` (with `bare`) and `row-names.js` from the cards, and its first column is the same neutral strip with each row's name in its rarity colour. Its row of stat names (the table's `<thead>`) stays at the top of the table, since the base totals card above already names the columns as you scroll; only with that card Hidden does it stick under the site header while you scroll through that relic series (the cards are `overflow-clip`, not `hidden`, so sticky still works). It needs a wide screen (`wide` in `composables/media.js`, 900px): narrower screens always show the list and don't offer the switch. All 9 stat columns show at once where they fit (`MAX_STAT_COLS`), each at least `STAT_COL_MIN_PX` (74px) wide; where they don't (1024px with the sidebar; picking fewer under Filter › Stats shows them all) each table becomes a sideways scroller (`data-series-scroller`) dragged together with the base totals, its row names sticky at the left. Its row of stat names then doesn't stick at the top when the totals card is hidden (a sideways scroller stops a sticky header).

**Sidebar (a dashboard, from 1024px):** the site's frame is a sidebar fixed at the left (`layout/AppSidebar.vue`, 16rem: `--sidebar-w` in `app.css`, `SIDEBAR_PX` and the `sidebar` ref in `media.js`), with the page beside it (`App.vue`). It's for site-wide navigation only, in two levels, as dashboards do; a page's own controls stay in the page (the tracker's toolbar, and the quick toolbar once that has scrolled away). Top to bottom: the logo; **Pages** (`PageLinks.vue`: routes with `meta.nav`, each with its `meta.icon`), and nested under the tracker's link while you're on it (route `meta.settings`; PageLinks' `sub` slot, indented on a guide line) its **regions** (`RegionNav.vue`): every region in page order with how much you've collected of its counted relic series (relics and set bonuses, unfiltered) as a % and a thin bar, and the ones your server hasn't reached under "Not yet unlocked". Selecting a region scrolls its banner to just under the base totals card (`data-region` on its item in `SeriesList.vue`) and moves focus to it; the region in view is marked (`aria-current="location"`), and one you just jumped to stays marked until you scroll yourself (near the end of the page its banner can't reach the line). The sidebar's list scrolls when it doesn't fit. The theme switch sits at the sidebar's foot, above **Collapse sidebar**, which folds it to a 72px rail of icons (remembered per browser: `relic-sidebar-collapsed`, `composables/useSidebar.js`; `data-sidebar-rail` on `<html>` narrows `--sidebar-w`, and the page and its table columns widen with it): each icon is named in a label beside it on hover or focus (`ui/HoverLabel.vue`) and for screen readers, and the regions are left out, as they need their names. The site header is hidden from 1024px. Full-width bands (the locked regions' tint) reach from the sidebar to the right edge (`--page-inset`). The rows share their look (`layout/nav.js`).

**Site header (below 1024px):** a hamburger at the top left and the logo; the hamburger opens **Menu** (`layout/MobileMenu.vue`): the sidebar's Pages and Regions (a region closes it first) and the theme switch, in a drawer from the left. The header sticks to the top, slides away while you scroll down and comes back on any scroll up (`composables/useHeadroom.js` on `composables/useScrollDirection.js`, the "reveal on scroll up" pattern, as in Gmail), so the menu is always in reach without a second bar taking room from the totals card. How much of it shows is `--header-offset` on `<html>`; the sticky totals card and table headers sit below it and slide with it. From 1024px with a mouse, where the sidebar shows, the quick toolbar appears at the bottom middle of the page column, beside the sidebar, once the page's toolbar has scrolled away; below 1024px, where the hamburger shows, the floating Settings button takes its place (both switch on the `sidebar` ref). Its buttons match the toolbar and are in groups split by dividers: the three menus in the same order (Tracking, View, Filter; icon buttons that open the same panels above the bar), then data and progress (export / import, share, admin settings, back to top), then hide (a chevron down; the eye icon is kept for showing and hiding content). The bar, and the tab it hides into at the left edge, rise to sit on top of the footer once it scrolls into view (`composables/useFooterLift.js`); the floating Settings button and toasts do the same, so nothing covers the footer's text. The bar, its tab and toasts sit beside the sidebar.

**Toolbar:** four items on one short line: **Tracking ▾**, **View ▾** and **Filter ▾** are menus (`DropdownMenu` with `TrackingPanel.vue`, `ViewPanel.vue` and `FilterPanel.vue`); on touch screens (`hasTouch`) each of those buttons opens the Settings drawer scrolled to its section instead (with no ▾, since nothing drops down) (`store.openTools(key)`, `TrackerMenu.vue`), so touch always uses the drawer, then **Progress** (Export / import; starting over is at the bottom of its modal). Tracking is what counts and how you collect (Set bonuses: Relics and sets | Relics only; Server progress, the latest relic series unlocked, with a read-only list of the regions; the interaction mode on touch screens; set bonuses and interaction mode are `SegmentedControl` button groups with an icon beside each name, explained in the toolbar's "?"); View is how the page looks (Relic series: List / Table on wide screens, Icon size, Base totals). "Settings" names them all together: the floating Settings button and its drawer. Items carry a short description rather than a "?" each; each menu has one "?". The phone Settings drawer (`TrackerMenu.vue`) shows the same panels as its Tracking, View and Filter sections. Each panel takes an `id` that prefixes its element ids, as the toolbar menu and the drawer can both be on the page.

**Theme:** a switch (`layout/ThemeToggle.vue`) at the foot of the sidebar, or below 1024px in the menu, not in the header, where it sat beside the phone's Settings gear and was easy to mistake for it. On is dark (`role="switch"`, "Dark theme"). The moon and the sun are drawn in the track (inline SVG: Font Awesome's solid sun looks like a cog at that size), and the knob covers the one that isn't the current theme, so the free space shows it: the sun in light (knob left), the moon in dark (knob right). The choice is saved (`relic-theme`, applied by index.html before the page paints); with none, the system setting wins (`useTheme.js`).

**Phones (under 640px, `mobile` in `composables/media.js`):** the page has no toolbar or How to use button. On wider screens How to use is a button at the right of the eyebrow line above the title (`PageHeader`'s `aside` slot): a `HelpTip` with `label`, whose card holds the `UsageHint.vue` list. Where the Settings drawer stands in for the floating controls (`settingsDrawer` in `media.js`: below 1024px and on touch screens), the button opens that drawer at its own How to use section instead, at the bottom (`HelpTip`'s `opens`, `store.openTools('how')`), so the instructions are in one place there; the save status sits after the toolbar's Progress label (`ToolField`'s `status`, `store.saveStatus`): "Saving…" in amber (`--color-pending`, shown at least 400ms), then "Saved in this browser" in green, or "This browser is blocking saving" in red. Help cards (the toolbar's "?" and How to use) are short points (`ui/BulletList.vue`): keep each to a line or two. There's no bottom bar, so the page gets the whole screen. The site menu (`layout/MobileMenu.vue`: the pages, the regions and the theme switch) is the header's hamburger at the top left, and slides in from the left (`SideDrawer`'s `side="left"`, `.drawer-left` in `app.css`; dragged left to close), so it isn't mistaken for Settings; at the top right a **gear** (`data-header-settings`) opens the Settings drawer too, since that's where people look for settings first: it shows only on pages that have it (route `meta.settings`: the tracker and its admin page) and carries the same filter count as the floating button (`ui/CountBadge.vue`). The floating button stays for reach further down, where the header has hidden. There's no edge swipe to open a drawer: on Android, a swipe in from either edge is Back, and the page has its own sideways drags (the totals row, the drawers, the relic sheet); the header comes back on any scroll up. A floating **Settings** button (gear icon; in code still the toolbar: `store.toolsOpen`, `TrackerDrawer`, `data-open-toolbar`) sits at the bottom right in thumb reach (`QuickToolbar.vue`, like Gmail's Compose button), a `card` like the desktop quick toolbar so it follows the theme: it shows its label at the top of the page and after a scroll up, and shrinks to its icon while you scroll down, leaving more room to read (both follow `composables/useScrollDirection.js`). It opens `relic-stats/TrackerDrawer.vue` with `TrackerMenu.vue`: the Set bonuses switch, the Filter options, icon size, the base totals card's Full / Condensed / Hidden, Export / import, Reset, Settings on the admin page, and How to use; it shows the active filter count as a badge. The Settings drawer and the menu push the page aside as they open, as app drawers do, instead of sliding over a blurred page: `SideDrawer`'s `push` sets `data-push`, the drawer's width (`--push-w`) and the way to go (`--push-dir`: left for Settings, right for the menu) on `<html>`, and `.page-push` in `app.css` (the page column in `App.vue` and the sidebar) slides by it; a drag that closes the drawer moves the page with it (`useDragDismiss`'s `follow`, `--push-drag`). The translate is only set while pushed, since any transform makes fixed things inside the column fixed to it instead of the screen: so the menu drawer and toasts sit outside the column, and the floating Settings button hides while its drawer is open. Drawers dim the page with the scrim, without a blur. Both drawers are `SideDrawer`s that slide in from the right and close on a drag to the right (past 30% of the width, or a quick flick; `composables/useDragDismiss.js`), Escape or a tap outside. **Touch devices of any size** (touch is the main input: `hasTouch` in `composables/useTouch.js`; phones, tablets, not a computer with a mouse) get the same Settings button and drawer in place of the icon-only quick toolbar (as does any screen below 1024px), because its icons only explain themselves in hover tooltips, which touch doesn't have. From 640px the page has its toolbar, so there the button appears once that has scrolled away, and the drawer adds the List / Table switch where the table fits (900px). The totals card's stats are sized so about 3½ (Full) or 4½ (Condensed) show before you drag it sideways; from 640px to 900px it's the same one row, with about 5½ or 6½ showing. The base totals card has no controls of its own there; it's the same rounded card as on wider screens, inside the page margins, sticking a little below the top. Drawers slide in and out with CSS (`.drawer` in `app.css`).

**Ticking (one-click, mouse):** a click on a relic or set box steps it on (`nextTap` in `core/model.js`, `RelicTick.vue`): a relic goes off → 0★ → 1★ … → awakened, so each new star is one more click, and stops there (one click too many used to lose every star); a set ticks on and off, bringing its lower bonuses with it (collecting Awakened collects 3-star and Complete set too) and taking its higher ones away with it (`setTiers` in `core/model.js`, `store.setTick`; however it's collected: click, popover, sheet or stat details). Hovering a set bonus with a mouse lightly outlines those other bonuses, and the relics it would raise, wherever they show (`composables/useSetPreview.js`), so it's clear what the click will change. It also collects the set's relics at the stars the bonus needs (`relicRaise` in `core/model.js`; `relicStar` in row-types.json: 0, 3 or 6 for awakened), asking first in `SetRelicsModal.vue` until "Don't remind me again" is ticked (per browser, `relic-set-relics-reminder`). A set whose four relics all have boxes follows them instead, as in the game (`followsRelics`, `syncSets`): its bonuses come and go with its relics (on every relic change, on load and on import). Collecting one of its bonuses by hand raises its relics to what that bonus needs, without asking, and the bonus then follows them; a collected one can't be taken back by hand (the relics would collect it again), so its details say what gave it instead of showing the button. The others are set by hand until flat-stat and conditional relics are tracked; then every set follows its relics and the by-hand path goes. A right-click steps it back (`prevTap`, `store.stepBackTick`): one star down, then off from 0★ (a set just unticks); on an unticked box it does nothing. Space on a focused box ticks it on or off; keys 0–6 set stars. Details: hover with a mouse. The popover’s star rating and its **Collect** button (it says **Collected** once it is, with a check; one toggle named "Collected" for screen readers, pressed or not) also set it directly. In the stat details’ side panel, its × or a click anywhere but a box or the panel empties it. **On a touch screen** (decided per press from its `pointerType`, `composables/useTouch.js`) a tap never ticks: it opens the details as a sheet at the bottom of the screen, like Google Maps' place sheet (`RelicPopover.vue` with `tip.sheet`, `composables/useRelicTip.js`), and the box is outlined and scrolled clear of it. Collected and the stars are chosen in the sheet. The **Interaction mode** **One tap** (`store.oneTap`, per-browser `one-tap`; Default is the sheet described above; chosen with a Default | One tap button group in the toolbar's Tracking menu and the drawer's Tracking section, both only where touch is the main input (phones and tablets, not a computer with a mouse, even one with a touch screen; `hasTouch` in `useTouch.js`)) makes a tap step the box like a mouse click instead, and each tap shows what it did in a short label above the box for about a second ("Collected", "2★", "Awakened", or "Removed" in the warning colour for a set tapped off; a tap on an awakened relic shows Awakened again; `tap-echo` in `app.css`); press and hold (half a second) opens the sheet, and the click that ends that press is swallowed (`holdOpen` in `useRelicTip.js`), since the sheet has scrolled the box out from under the finger. In Default mode, once three boxes have been collected through the sheet, its foot offers One tap with a **Turn on One tap** button (`OneTapTip.vue`): on at most three sheets, never again once answered: description on the left, **Turn on One tap** and **Keep as is** side by side on its right (the text wraps), then a line saying it can be changed in Settings under Interaction mode (per-browser `one-tap-tip`). The page stays usable behind it: a swipe scrolls, a tap on another box shows that one. In a modal (stat details) it scrolls the modal's own content to bring the box clear, never the page behind it; when the content runs out of room it gets extra space at the bottom while the sheet is open, which only grows as you switch boxes and goes when the sheet closes, after the content has slid back down smoothly. A drag that closes the sheet or a drawer slides it out from where the finger let go, and a short drag slides it back into place (`useDragDismiss.js`). On phones the stat details modal fills the screen (`CenterModal`'s `full`), and its figures (Remaining, Max, Relics, Sets) are one row with short labels that swipes sideways if it doesn't fit. It closes on a drag down (from the handle, or anywhere when its content doesn't scroll; `composables/useDragDismiss.js`, shared with the drawers), its close button, Escape or a tap elsewhere. On phones (under 640px) the totals are one row you drag sideways (`composables/useDragScroll.js`): a press only becomes a drag after 8px sideways, a drag never opens a stat, and a mostly vertical swipe still scrolls the page. The page doesn't scroll while a modal or drawer is open (`:root:has(dialog[open])` in `app.css`).

Selecting a stat total opens its details (`StatDetails.vue`, open while the store's `openStat` is set): the figures, and every relic and set that counts toward it, grouped by quality and row type (`statBreakdown` in `core/model.js`). Its boxes are the same `RelicTick`s as the cards'. While a modal `<dialog>` is open the rest of the page is inert, so the relic popover is drawn inside the dialog instead (`host` in `useRelicTip`). On a wide screen (900px+) with a mouse there's no popover in it: the modal is wider (`CenterModal` size `xl`) and the details show in a side panel to the right of the list (`pane` in `useRelicTip`, `tip.pane`; `RelicTipContent.vue`, the content the popover and sheet use too), sticky as the list scrolls, so they never cover the figures. The panel keeps the last box hovered (that box is outlined), so the pointer can go over to its stars and Collect (at the panel's foot for sets too: `RelicTipContent`'s `fill`), and has a × to empty it; before any is hovered it's a dashed placeholder the same height as a card (`--pane-h`, about the tallest card), so the modal doesn't change size. The "Only what counts toward the base totals" note runs across the whole modal under both. Touch screens and narrower windows keep the popover or the relic sheet.

The popover's "From" is a link to the relic's series card (element id `series-<id>`). `useSeriesJump` handles it: it shows the card's region if its banner folded it away, closes the stat details, scrolls the card to the middle of the screen below the sticky totals (or just below them, if it's too tall to fit), and makes it glow for 3 seconds (`series-flash` in `app.css`). Popovers stay closed until that scroll ends.

It's saved in localStorage under the key `relic-tracker`. Every key the site stores starts with `relic-` (`storageKey()` in `core/storage/keys.js`; `usePersistentRef` adds it), so it can't clash with other sites on the same address, such as other GitHub Pages projects; the docs name preference keys without it (`icon-size` is saved as `relic-icon-size`).

---

### Admin page and Settings
Admin settings (edit box counts, stat values) aren't shown to visitors. Open **`/#/admin`** (e.g. http://localhost:4173/#/admin) and enter the password (`1234` for now). Admin settings then opens, and an Admin settings button shows in the toolbars on that page. It stays unlocked for that browser tab; leaving the admin page hides Admin settings again and stops box-count editing. **Reset progress** is for everyone, but not in the toolbar: it's rare and can't be undone, so it's a "Start over" row at the bottom of the Export / import modal (`ExportModal.vue`), which suggests exporting a code first. Its confirmation (`ResetModal.vue`) only enables Reset once **RESET** is typed, as GitHub asks for a repository's name before deleting it, so a stray tap or Enter can't wipe progress. It goes back to a fresh server (`defaultState` in `core/model.js`): no ticks or stars, set bonuses on, and only the `startRegions` (defaults.json) relic series switched on and shown, the rest hidden and switched off. Edited box counts and stat values stay. A new visitor starts the same way. Each toolbar item has a small label above it (`ui/ToolField.vue`) with a "?" that explains it in a card like the relic popovers: on hover with a mouse (a click pins it), on tap on touch (`ui/HelpTip.vue`).

**Scrollbars and right-click:** every scrollbar (the page, modals, drawers, the sheet, text boxes) is a thin rounded thumb on a transparent track, like a Mac's, in the theme's colours (`::-webkit-scrollbar` in `app.css` for Chrome, Edge and Safari; Firefox gets its thin one in the same colours; `--color-scrollbar`). The page keeps the scrollbar's room while a modal or drawer stops it scrolling (`scrollbar-gutter: stable`), and that strip takes the backdrop's shade (`--color-scrim-on-ground`), so it doesn't show as a light bar at the right edge. The browser's right-click menu is off on the page (`composables/useContextMenu.js`, set up in `main.js`): right-click is the relic boxes' (one star back). It stays in text fields (the export / import code), on links and on selected text, where it does something people need.

**Toasts:** call `useToast().toast({ title, detail, action })` (`src/composables/useToast.js`) from any component to show a short notification at the bottom left (on phones across the bottom, just above the floating Settings button); `ui/ToastHost.vue` (mounted once in `App.vue`) shows them above modals, and each closes itself after 4 s, or 10 s with an `action` (`{ label, run }`, a button that runs it and closes the toast); the timer pauses while a toast is hovered or focused (`pause` / `resume`), so there is time to read it and reach its button (WCAG 2.2.1). A finished import uses it ("Import Complete"), and so does collecting that unlocks regions (with Undo).

To change the password or the address, edit `src/admin.config.js`: it keeps only the password's SHA-256 hash, and says how to make a new one. The check runs in the browser (this is a static site), so it keeps visitors out of Settings but isn't real security; Settings only changes the visitor's own browser anyway. The check needs https or localhost.

## Common changes

### Add a page
1. Create `src/pages/MyPage.vue`, with `PageHeader` and a `card` (as the pages in `src/pages/` do).
2. Add a route in `src/router.js`:
   ```js
   { path: '/my-page', component: () => import('./pages/MyPage.vue'),
     meta: { nav: 'My Page', title: 'My Page', wip: true } },
   ```
   `meta.nav` puts it in the top navigation (in route order), `meta.title` sets the browser tab title, and `wip: true` shows a WIP badge. Remove `wip` when it's done.
3. If the page needs its own data or state, give it its own folder under `components/` and, if needed, its own store in `stores/`, following the relic-stats pattern.

### Add a relic series
Usually nothing to do: when the wiki has a series that `series.json` doesn't, `npm run import:relics` adds it (id from its initials, region matched by name). If its region is new, add it to `regions.json` first (see below). Afterwards you can change its `id` (before anyone ticks it) or `note`; the import keeps those.

An entry in `src/data/series.json` looks like this:

```json
{
  "id": "fw",
  "name": "Frostfire Waltz",
  "region": "ignis",
  "pools": [71],
  "rows": ["m", "ms", "m3", "ma", "l", "l3", "la"],
  "counts": {
    "m":  { "cr": 1, "db": 2 },
    "l3": { "bl": 2 }
  }
}
```

- `id`: short, lowercase letters and digits only, unique, and **never changed later** (saved ticks use it).
- `region`: a region `id` from `regions.json`. For a series shared by two regions use a list, e.g. `["aqualis", "loong-haven"]`. Series that are next to each other in the file and share a region appear under one heading.
- `note` (optional): a short line shown next to the name, e.g. `"Shared with Celestial Crafts"`.
- `pools`: the game's relic pool id(s), which tie the series to the wiki (see `pools` in Purrwikimania's `relics.json`, e.g. `11` is Sylvan Relics). A shared set series lists both pools, e.g. `[11, 21]`, and holds only the sets made of relics from both.
- `name`, `rows`, `counts`: **set by the import from the wiki**; don't edit them by hand. A series with one pool takes the pool's name; a shared series keeps its own.

Existing progress and export codes keep working.

### Game data comes from the wiki
[Purrwikimania's relic gallery](https://www.purrwikimania.com/relics) is the source of truth. `scripts/import-relics.mjs` reads its relic data and makes ours match:

- `series.json`: adds missing series, and sets each series' name, rows and box counts
- `defaults.json`: the default % of every row and stat (`statValues`), at level 1 with no stars
- `relics.json` (generated): the relic or set behind each box, its details, and the star multipliers
- `catalog.json` (generated): every relic for the Collection Tracker, with the value curves (per relic level), season bonuses (per season level) and star tables, trimmed to the properties relics use
- `public/relics/`: every relic's icon

Run it after a game update, and check what changed in its output:

| Command | What it does |
| --- | --- |
| `npm run import:relics` | Syncs everything above, and downloads icons that aren't saved yet |
| `npm run import:relics -- --check` | Changes nothing; lists every difference (exit code 1 if there are any) |
| `npm run import:relics -- --refresh` | Also downloads every icon again |

`npm test` fails if `series.json` or the default values drift from `relics.json`, so a hand edit gets caught; re-run the import to fix it.

How a box is matched: a relic row (Mythic, Legendary, Epic) takes the relics of that quality from the series' pool whose effect is the box's stat (shared series have no relic rows). A set row takes the sets of that quality whose relics come from exactly the series' pools and whose bonus for that row (complete, 3-star, awakened) is the box's stat. Within a cell they're in game id order. Only the special stats are tracked (`STAT_PROPS`): relics and set bonuses of other stats get no box, so a row type shows only where a relic series has some (Rare relics and sets have none, and Legendary and Epic complete set bonuses, and Epic awakened ones, give other stats, so there are no such rows). A new relic series the wiki lists with no relics yet (a placeholder, like Nova's) isn't added until it has some. The maps from stat keys and row types to the game's names (`STAT_PROPS`, `ROWS`) are at the top of the script.

### Collection Tracker
`pages/CollectionPage.vue` lists every relic in `catalog.json` (imported with a dynamic `import()`, so it's a chunk of its own the stat tracker never loads). It's a table, like a database site's: **Relic** (`StarCollect`: the relic's 40px icon and its name in its rarity's colour, in a set width (208px, 176px condensed: wide enough that the check rarely pushes a one-line name onto two lines; the Relic and Stars cells have 4px after them rather than 12px, so every column still fits at 1280px beside the sidebar), a step smaller than the row's text (13px) so more fits, on up to two lines (one in condensed rows), a longer name ending in … (the full name is in its tooltip and the row's details); it has no border or fill (a fill read as the row being highlighted), and under the pointer its background brightens a little (`--color-ctl-hover`, see-through, so it works on striped, hovered and selected rows); collected and uncollected are told apart by colour against grey, as in a game's collection, and a check: collected has the icon in colour, the name bold in its rarity's colour and a green check after it (stuck to the last word, so a wrapping name never leaves it alone on a line); uncollected the icon greyed out and the name in muted grey; selecting it collects the relic or takes it back; on phone cards, whose name is beside it, it says Collected (with the check) / Uncollected under the icon), **Stars** (`StarRating`, the popover's, left-aligned: picking a star collects at that level, the highest lit one again goes back to 0★), **Rarity** (a swatch in its colour and its name), **Stat** (a column of its own: the stat's name, then the 0★ value with the green extra from stars beside it, in plain-weight figures that line up), **Element** (its icon and name), **Region**, **Relic series** (a relic from no relic series: Other / Event), and a "+" that opens its details under the row, in a panel sunk in with a subtle inner shadow (`--inset-shadow-well` in `app.css`; on phone cards too) (its full name, what any hidden column would say, a conditional relic's condition with what one trigger gives and its trigger limit, its element stat, its set, an NPC's affinity bonus). Flat values are abbreviated to three significant figures in thousands and millions (`formatValue(…, { short })` in `core/collection/value.js`: 188,213 is 188K, 1,884,483 is 1.88M, under 1,000 as is), in the Stat column, the green star extra and the row's details; percentages never are. There's no toggle; hovering an abbreviated value shows it in full in the browser's tooltip (`title`: "+188,209"), and the condition text's title has its full figure too. **Columns** (beside Rows; a menu of checkboxes, remembered per browser as `star-columns-hidden`) hides any column but Relic. When the columns don't fit, the table is dragged sideways (mouse, finger, a trackpad's sideways swipe or shift+wheel; `useDragScroll`), settling on a column's edge, with a fade on the side that has more; there's never a scrollbar inside it (its wrapper hides overflow both ways). In a table under 896px wide (a container query on the card) the bulk bar's Collect, Take back and Clear selection are icons, so it stays one line.

- **Your levels:** Relic level (1–28), **Server progress** and Season level (0 to the season's max; levels past the promotion's cap), at the top of the page under its description, not in a card (`StarLevels.vue`). Server progress is a button saying the latest relic series unlocked, opening a menu with the same panel as the Special Stat Summary's Tracking menu (`relic-stats/ServerProgress.vue`, used by `TrackingPanel.vue` too) and the same saved setting, so changing it on either page changes both. The season bonus comes from it: the latest region unlocked gives the season (Aqualis is Season 1, the wiki's seasons in order); at the start regions there's none and Season level is off. A value is worked out as the wiki does (`core/collection/value.js`): the curve at the relic level, the season's bonus at the season level, then the star multiplier, rounding down at each step; a conditional relic counts every trigger up to its limit at relic level + season level (its condition is assumed maxed out).
- **Collection summary** (`CollectionSummary.vue`, above the controls; `collectionSummary` in `core/collection/table.js`), in two tabs (`ui/TabBar.vue`: the ARIA tabs pattern, arrow keys moving between them; the last one used is remembered per browser, `star-summary-tab`): **By element** gives the same counts per element (`elements`, in `ELEMENTS` order, each with its icon, ending in "All elements"); **By region**, the default: for each relic series, grouped by region (relics from no relic series last, as Event under Other), how many of each rarity are collected ("3 / 20" with its % at the right, muted, above a bar in the rarity's colour, green with a check when complete; the all-series row gives each rarity's % too; no Divine column, as its only two relics are event ones, counted in Other's All) and its %, then a row for all relic series; the overall count is in its header, which folds it away (`star-summary-open`, starting open, but folded on phones). It counts every relic, whatever the filters, but only in the relic series Server progress has unlocked (`released`; relics from no relic series always count). On narrow screens it scrolls sideways with the names pinned at the left.
- **Bulk edit** (no toggle: ticking any relic's box is bulk edit, and unticking them all ends it): a checkbox column at the far left, always shown (at each card's left on phones; `ui/CheckBox.vue`, in the theme's colours, inside a span whose padding makes the 44px target and handles the click, so shift-selecting works on the padding too (not a label with `.prevent`: the browser would undo the box's change after Vue made it); `collection/check.js` keeps the header's checkbox lined up with the rows'), and, while any is selected, a bar in place of the Rows bar (`StarBulkBar.vue`, sticky under the site header; the same height, `BAR_H` in `collection/check.js`, so the rows don't move when the first box is ticked): how many are selected, Collect, Take back, a star level for them all (0★–5★, Awakened; collects them too; a native select where touch is the main input) and Clear selection, on one line (icons, named for screen readers, on phones). Selecting works like Gmail: shift-selecting a checkbox selects (or unselects) everything from the last one selected to it, in the order shown, across pages (`selectRange` in `core/collection/table.js`); the header's checkbox selects the page (half-filled when some are), and then "Select all N" selects everything the search and filters show. A selected row is tinted. The change is one action (`store.bulkRelics`): relics with a box change it (unlocking relic series and syncing sets as one collect does), the rest `r`, saved once, with a toast saying what changed and Undo for all of it. The selection stays after an action; what the search and filters hide drops out of it.
- Rows have no divider lines between them: every other row (table rows and phone cards) has a subtle zebra stripe (`--color-row-stripe` in `app.css`, StarRow's `striped`). A row's background lights up under the pointer (`--color-row-hover`, solid, so the summary's pinned names match; a selected row is tinted instead). The table and the summary don't select text (`select-none`), so clicking and dragging across them (shift-selecting, picking stars) doesn't highlight anything.
- **Rows** (above the table, per browser `star-density`): **Full** (40px icons, two lines) or **Condensed** (20px icons and `StarRating`'s `small` stars, one line: name and effect; its rarity and "Conditional" move into the "+" details, and on phones its element, region and relic series too).
- **Find** (`StarControls.vue`): the filters in a card that folds like the Collection summary, its header saying how many are on and how many relics show ("85 / 1,393 relics"; remembered per browser, `star-filters-open`; starting open, but folded on phones), then, under the card, the search (every word, in name, set, stat, relic series, region, NPC) and Reset filters under them. Filters: Rarity (Divine, Mythic, Legendary, Epic, Rare) and Element chips, Status (All / Collected / Missing), and **Region** and **Stats** as selects that pick several (`ui/MultiSelect.vue`: a button styled like `NativeSelect` saying what's picked, "All stats", a name, a quick pick's name or "3 stats", opening a `DropdownMenu` as wide as it of `ui/CheckBox.vue` checkboxes; with a mouse, hovering an option's row shows **Only** at its right, like Google Flights' airline filter, which picks just that option; while the keyboard is in use it also shows while its row has focus, so Tab reaches it, but with the mouse it follows the hover alone (a click focuses the checkbox, which would otherwise keep it up after the mouse moved on); touch screens don't get it, since nothing hovers there). Stats is laid out like the Special Stat Summary's: All, the quick picks Offense and Survival, a divider, then every effect stat relics have under its group's heading (Special stats, Flat stats, % stats ("ATK %"), Other; `STAT_PRESET_PROPS`, `SPECIAL_PROPS`); it counts once in the Filters badge. **Not released yet:** relics from relic series your server hasn't unlocked (Server progress) are hidden unless shown (the Not released yet filter, Hide | Show, or the Show them link in the note under the search, which says how many are hidden); event relics always show. Shown, each has a lock tag "Not released yet" under its relic series (on condensed phone cards, a lock before its name). Unlocking more in Server progress shows them at once (`isReleased`, `filterRows`' `released`).
- **Sorting:** each header sorts by its column (Relic by name, Rarity rarest first, Stat by stat then value, Stars highest first, Element in the filter's order, Region and Relic series in page order; ties by relic series, rarity, id), and again the other way (`aria-sort`). Rows keep their place while you change stars: the order and filters apply again when you change them, so a row doesn't jump or vanish under the pointer (like Missing only's `kept`).
- **Pages:** 25, 50 (default) or 100 a page, "Showing 1–50 of 1,393", Previous / Next and page numbers, above the table and under it (`StarPager` `place`: the top one has no Per page, and only the bottom one is announced), so bulk edit can page on without scrolling down; changing page scrolls to the top pager; a new search, filter or sort goes back to page 1.
- **Phones:** cards (icon, name, effect, region and relic series, then the stars), with a Sort select and a direction button.
- **Shared stars:** `composables/useStarView.js` gives `StarRating` a view keyed by relic id. A relic with a box in the Special Stat Summary (`relicKey`) reads and writes that box (`setStar` / `setTick`, with unlocks, Undo and set syncing); any other is in the saved progress' `r` (`store.setRelicStar`, `setRelicCollected`). So the export code carries both; Share doesn't carry `r` yet.
- Remembered per browser: `star-level`, `star-season-level`, `star-filters`, `star-sort`, `star-page-size`, `star-density`, `star-columns-hidden`, `star-filters-open`, `star-summary-tab`, `star-summary-open`; the search and page aren't.

### Relic boxes, stars and the popover
Each box shows the relic it stands for (on set rows, the set's four relics), greyed out until ticked. Hovering or focusing one opens a popover (`RelicPopover.vue`, with `RelicDetails` / `SetDetails` and `StarRating` inside): on the side of the box with more room in the window under the totals card, so a box in its upper part opens below and one in its lower part above (`usePopoverPlacement`, as Radix and Floating UI do it). The side depends only on where the box is, never on the card's height, so a whole row opens the same way; it sticks (for the next boxes too) until the other side has clearly more room (`HYSTERESIS`), and doesn't flip while scrolling. Only a card that fits neither above nor below goes beside the box, in cards and table view alike. With a mouse, View's **Relic details** (`popover-place`, per browser) can put it at the bottom right of the screen instead (Bottom right): it then stays, showing the last box hovered, until its close button, Escape or a click elsewhere, so the pointer can travel to it. Touch screens don't offer the choice. On touch screens a tap opens it as a sheet at the bottom of the screen. For a relic it shows the name, quality, element, effect, set and source, plus a **star rating** like the game's (`data-star-rating`): five stars that light up gold to its star level (with a mouse, hovering previews which would light), then the awakened star (`ui/StarIcon.vue`, from `public/icons/star.svg` and `immortal_star.svg`; awakened turns all five prismatic too). Choosing a star collects the relic at that level; choosing the highest lit star again goes back to 0★ (awakened goes back to 5★). **Collected** ticks or unticks a relic or a set bonus, with a mouse too: a collected relic with no lit star is 0★. With a relic box focused, keys 0–6 set its stars too. For a set it shows its relics and all three bonuses, with the row's bonus highlighted.

Stars multiply a relic's value as in the game: ×1.2, ×1.4, ×1.6, ×1.8, ×2 for 1–5★ and ×4 awakened (from the wiki). A ticked relic or set gets a border in its rarity's colour (Mythic, Legendary, Epic: `QUALITY_COLORS`) and a star badge; star levels don't change the colours, so a relic keeps looking like itself. The badge (bordered in the same rarity colour) and the chosen star in the popover are neutral and not filled. Awakened stands out: the holographic gradient (`--star-holo`) as the box's and badge's border, a soft glow, and the awakened star (`star-style.js`). The totals bar shows the 0★ total, with the extra from stars beside it in green (`+3%`). Everywhere a number has stars on it, it reads the same way, base first and the extra after it in green, so the green part is never already inside the number before it: the relic popover's effect is "Crit Rate +5%" (the number the base totals count) under the label **Base effect** (like a set's "Complete set bonus"), with the green "**+2%**" beside it, as in the totals card, and nothing else: no line under it, no "Stars" heading over the rating, and the element stat ("Affinity 280", in ink like the effect) beside the element icon by the name, so the popover stays short; the full figures are in the stat details (`RelicDetails.vue`); the stat details show them like the totals card: Collected, the big number, with the green "+2%" beside it, then a muted line "7% with stars & awakening" like the relic details' (just Collected without stars; screen readers get it as a sentence). The figures under the bar are Remaining, **Max** (the most it can be at 0★; not "Base total", which in the card means what's collected), Relics collected and Set bonuses (`StatDetails.vue`). The with-stars sum is only shown there, not as a toggle: the tracker counts base values, and a switch that changed what the big numbers mean would make screenshots and comparisons ambiguous. Unticking a relic clears its stars. Stars only apply to relic rows; set bonuses don't have stars.

A box with no relic bound, for example one added with Edit box counts, shows as a plain checkbox.

### Add or change a region
Edit `src/data/regions.json`:

```json
{
  "id": "aqualis",
  "name": "Aqualis",
  "color": "#2a1c68",
  "background": "Moonlit_Shrine_of_Spirit_Flames.webp",
  "backgroundPosition": "center 40%"
}
```

Each region (or shared pair) is a card (`SeriesList.vue`, `data-region-card`): its banner is the card's header, and its relic series cards sit inside on a darker panel padded by `--region-pad` (the base totals card spans the full width, and from 900px its row is padded by the same amount plus 1px so its columns line up with the tables). Selecting the banner folds the region away, leaving just the header (`RegionHeading.vue`: a button filling the heading, with `aria-expanded`). Its relic series slide shut, or slide open (`composables/useCollapse.js`, a height animation on the outer box; its padding is on an inner box so it can start from 0); the page doesn't scroll, so what's below just moves with the region's height. With reduced motion it opens at once. The banner: the `background` picture across the whole banner, with the region's name in white over a slightly see-through dark shade on the left that fades out to the right (`--color-image-shade` in `app.css`), so the name reads on any picture. The region's `color` sits underneath: it shows while the picture loads, and alone for a region without a `background`.

- `background` (optional): a file in `public/backgrounds/`. Use a `.webp` about 1600px wide (a few hundred KB at most): every file in `public/` is copied into the built site, so keep the full-size original (a PNG) in `art/backgrounds/` instead, and export the `.webp` from it.
- `backgroundPosition` (optional): which part of the picture shows in the short, wide banner, as a CSS `object-position` (default `center`).
- `color`: a dark tone from the picture, so the banner looks right while it loads (and the white name stays readable on it).

A shared series' banner (e.g. "Aqualis + Loong Haven") blends the two colours underneath. For its picture, add an entry to `src/data/banners.json` with the region ids, in any order:

```json
{ "regions": ["aqualis", "loong-haven"], "background": "Aqualis_and_Loong_Haven.webp", "backgroundPosition": "center 40%" }
```

Without one, it shows the first of its regions' pictures. The relic popover uses the same picture.

### Use an icon
`<FaIcon icon="sliders" />` works in any component. Register new icons in `src/icons.js` as above. For an icon-only button with a hover tooltip, use `<IconButton icon="…" label="…" />` from `components/ui/`.

### Change how many boxes a cell has
Box counts come from the wiki (`npm run import:relics`). To try something different locally, turn on **Edit box counts** in Settings (on the admin page); that's saved per browser and doesn't touch `series.json`. Ticks saved in the browser keep working. An export code made before the change still loads, but skips that one series and says so.

### Change the defaults
Everything a first-time visitor (or anyone without saved progress) starts with is in `src/data/defaults.json`:

```json
{
  "setBonuses": true,          // count set bonuses in the totals
  "startRegions": ["verdantglade", "cinder-ridge"], // unlocked on a fresh server: a new visitor (and Reset) gets
                               // only these regions' relic series switched on and shown; [] = all of them
  "editMode": false,           // start with "Edit counts" on
  "statValues": {               // % one box adds, per row type, per stat (set by the import)
    "m":  { "cr": 5, "cd": 7.5, … },
    "l3": { "cr": 0.8, "db": 0.4, … }
  }
}
```

(JSON has no comments; they are only here to explain.) `statValues` is overwritten by `npm run import:relics`, since the wiki's values are the reference; visitors can still change them in Settings. `null` means "no value", shown with a dashed outline. Rebuild (`npm run build`) after editing; `npm run dev` picks changes up straight away.

Saved progress wins over the defaults: values a visitor typed in, their relic series switches and their Set bonuses setting stay as they are. The new default values apply to every stat value they haven't edited.

### Add a stat column
1. Add `{ "key": "xx", "label": "New stat" }` to `src/data/stats.json`, with `"group": "Offense"` or `"Survival"` if it belongs to one of the Stats filter's quick picks, and its game property in `STAT_PROPS` in `scripts/import-relics.mjs`. The key is two lowercase letters, never changed later.
2. Map its key to the game's property name in `STAT_PROPS` in `scripts/import-relics.mjs`.
3. Run `npm run import:relics`: it fills in the counts and default values.

It shows up automatically in the totals bar, in every row that has boxes for it, and in Settings. Adding a stat changes the box order inside a series, so export codes made earlier will skip series that gained boxes for it.

### Add a row type
Add to `src/data/row-types.json`:
- `"kind": "relic"`: one box per relic, like Mythic; can have stars. Give it a `valueLabel` for Settings, such as "Each epic relic".
- `"kind": "set"`: one box per set bonus.

`quality` (Mythic, Legendary or Epic) groups the row under its rarity in a stat's details.

Its name shows in its `quality`'s colour (`QUALITY_COLORS`). Then add it to `ROWS` in `scripts/import-relics.mjs` (its game quality, and the set bonus for set rows) and run `npm run import:relics`, which adds it to the series that have it and sets its values.

### Add a feature
1. **Logic:** write a pure function in `src/core/` and a test for it in `tests/tracker/` (Share's in `tests/share/`).
2. **State:** if it changes saved data, add an action to `src/stores/tracker.js` that goes through `change(...)`, so saving works automatically. If it is a view setting, add a `ref` to the store.
3. **UI:** add or extend a component in `src/components/relic-stats/` that calls the action. Reuse `ui/` pieces. Admin-only options belong in `SettingsDrawer.vue` (only on the admin page) rather than the toolbar. A setting goes in `ViewPanel.vue` if it only changes how the page looks, `TrackingPanel.vue` if it changes what counts or how you collect, `FilterPanel.vue` if it changes what shows; each is both a toolbar menu and a section of the phone Settings drawer (a choice is a `SegmentedControl`, with icons if they help; explain it in one short bullet in the toolbar's `HELP`, not in the menu); a setting with a name and hint is a `FieldGroup`. A new menu or a one-off action (like Export / import) goes in `relic-stats/tools.js` (`MENUS`, `progressActions`), which the toolbar, the quick toolbar and the Settings drawer all list.

Example: a "hide finished series" toggle would be a `hideDone` ref in the store, a check in `SeriesList.vue`'s `groups`, and a switch in `FilterPanel.vue` (it changes what's shown, like Missing only).

### Restyle
Colours and fonts are tokens in the `@theme` block of `src/css/app.css`; components use only tokens (no hex, `white` or `black` in markup):
- **Knobs** (top of `app.css`): every theme colour is built in OKLCH from a few settings. Neutrals (backgrounds, cards, borders, text) in both themes share one hue and tint, `--hue-neutral` (214.5) and `--chroma-neutral` (0.0065), taken from the seed grey `#121617`, which is dark mode's page background; only their lightness differs (0 chroma = pure greys). The accent is monochrome (near-black in light mode, near-white in dark, same tint), so the game's rarity and star colours are the only colour on the page; for a coloured one raise `--tint-accent` and set `--hue-accent` to a free hue (teal 195 is the clearest gap). Also `--hue-warn` (brick red), `--hue-good` and `--saturation` (0.75: how colourful the coloured tokens are).
- **Tokens:** page structure (`ground`, `surface`, `raised`, `line`, `line-strong`, `frost`), `scrim`, `shadow` and `locked` (the tint under "Not yet unlocked"), text (`ink`, `muted`, `faint`), accents (`accent`, `accent-rail`, `accent-wash`, `warn`, `good`), `sets` (set bonuses in the stat details bar), `on-image` / `image-wash` (on region banner pictures), `detail-rule` / `detail-label` (the relic details' Effect lines and label: white in the dark theme, the usual line and muted in the light one) and rarities (`mythic`, `legendary`, `epic`). Each is `light-dark(light, dark)`. Game colours (rarity badges `QUALITY_COLORS`, star tiers `--star-*` and element gradients `--element-*`) are fixed and don't follow the knobs. `ElementIcon.vue` uses an element's SVG as a CSS mask over its `--element-*` gradient, with a soft glow behind it in `--element-*-glow` (its deeper colour, 30% darker) for contrast; to recolour an element, change its gradient in `app.css`, not the SVG.
- **Corners** are sharp: `--radius-card` (6px; 4px on phones) for cards, popovers and modals (`rounded-card`), `--radius-ctl` (4px) for buttons, inputs and button groups (`rounded-ctl`); segments inside a group use `rounded-xs`. Avoid `rounded-full` pills.
- **Shared styles:** `pressed` (a pressed toggle or a group's current choice), `eyebrow` (small uppercase labels), `card`. Button groups are `ui/SegmentedControl.vue`, multi-pick filters `ui/ChipFilter.vue`; buttons `BaseButton` / `IconButton` / `CloseButton`.
- **Breakpoints:** Tailwind's `sm` (640px) and `lg` (1024px, the sidebar). In script, use the refs in `composables/media.js` (`mobile`, `wide` from 900px, `tableFits(columns)` for the table, `sidebar`, `hasTouch`) rather than a new `matchMedia`, and `reducedMotion()` before animating. The moon/sun switch in the sidebar (or the menu) switches theme and remembers the choice. Without a choice, the visitor's system setting applies.

Reusable looks are small utilities in the same file: `card` (white panel with border and shadow), `eyebrow` (small uppercase label) and `wrap` (centred page column).

### Save progress somewhere else (e.g. a server)
Write an adapter with the shape in `src/core/storage/index.js`:

```js
export function createApiStorage() {
  return {
    label: 'your account',
    async load() { const r = await fetch('/api/progress'); return r.ok ? unpack(data, await r.json()) : null; },
    async save(state) { const r = await fetch('/api/progress', { method: 'PUT', body: JSON.stringify(pack(state)) }); if (!r.ok) throw new Error(); },
  };
}
```

Then return it from `createStorage()`. The store already coalesces saves and shows `Saved in <label>.`

### Change the export code format
The format lives entirely in `src/core/codec.js` (`encode` / `decode`). If you change it, change `PREFIX` too so old codes are rejected cleanly instead of loading wrongly.

### Share
**Share** (a Progress action in `relic-stats/tools.js`, so it's in the toolbar, the quick toolbar and the Settings drawer) opens `share/ShareModal.vue`: a name and a server, both optional and remembered in this browser (`relic-share-name`, `relic-share-server`), a line saying what the link will show, then **Copy link** and **Open**. The link is `/#/share/<code>`, and holds everything: the site has no server. It's the collection as it is when the link is made, with that day's date; it doesn't follow later changes.

- **The code** (`core/share/codec.js`, `encodeShare` / `decodeShare`): `S1.<base64url bytes>.<checksum>`, a compact bit stream so even a full collection with every relic awakened stays under 500 characters (the export code is about 4,000 then, over Discord's 2,000-character limit). Per relic series the tracker counts: its id, a hash of its box layout, a bit per box and 3 bits of stars per collected relic. A relic series whose boxes changed since (or that's gone) is skipped and named on the page; the rest still shows. Admin edits to counts and values aren't shared. To change the format, write `S2` and leave `S1` links unreadable rather than misread.
- **The snapshot** (`core/share/snapshot.js`, `buildSnapshot`): the shared collection as plain data, built only from `core/model.js` (`computeTotals`, `seriesProgress`, …), so a share always adds up as the tracker does. Each set is one entry there, its bonuses in `tiers` (complete, 3-star, awakened), drawn as one box with the highest collected as its badge and all three in its details (the tracker keeps a box per bonus, since each gives a different stat). The page draws only this, so a later "Save image" can draw the same thing without changing the page.
- **The page** (`pages/SharePage.vue`, `components/share/`): header (name, server, Server progress, the date, % complete), what's collected by rarity and by stars, the base totals, then each region tracked with its relic series and every box (collected ones with their stars, the rest dimmed; from 1024px a region's relic series sit side by side, three to a row for a region with three, else two). A region shows all its relic series, so it reads whole: one the sharer's server hasn't reached is greyed out with "Not released yet" and no boxes (`released: false` in the snapshot; it counts nowhere, and a relic series the link couldn't read is left out, since the page names it). The only interaction is a box's details: hover or focus with a mouse or keyboard, a tap on touch (the relic sheet). It never reads or changes the visitor's own progress.
- **What it shares with the tracker** (keep this small): `core/` functions, `src/data`, `RelicFace.vue` (a box's look), and the relic details (`RelicPopover`, `RelicTipContent`, `RelicDetails`, `SetDetails`, `StarRating`), which read a collection through `composables/useTrackerView.js`: the tracker's store by default, or the share's state, read-only (no Collect button, stars only shown, "From" as plain text). Tracker changes elsewhere don't reach Share.
- **Checks:** working on the tracker, run `npm run test:tracker`; on Share, `npm run test:share`. Run both only when changing what they share (above).
