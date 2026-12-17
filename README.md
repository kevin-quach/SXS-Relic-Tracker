# Relic Tools

A small site of relic trackers:
- **Relic Stat Tracker:** a checklist for relic collections. Tick the relics and set bonuses you own, and the bar at the top shows the obtained, missing and total percentage of every stat.
- **Relic Star Tracker:** a work-in-progress placeholder page.

It builds to a static site, so it needs no server. Relic names, details and icons come from [Purrwikimania](https://www.purrwikimania.com/relics).

## Stack

| Part | What it does | Package |
| --- | --- | --- |
| [Vite](https://vite.dev) 8 | Dev server (`npm run dev`), production build (`npm run build`) and preview (`npm run preview`). Config in `vite.config.js`. | `vite`, `@vitejs/plugin-vue` |
| [Vue 3](https://vuejs.org) | UI, as single-file components (`.vue`, `<script setup>`). | `vue` |
| [Vue Router](https://router.vuejs.org) 5 | Pages and the main navigation (hash URLs, e.g. `/#/stars`). | `vue-router` |
| [Pinia](https://pinia.vuejs.org) 4 | The tracker's state store (`src/stores/`). | `pinia` |
| [Tailwind CSS](https://tailwindcss.com) v4 | Styling. Loaded through its Vite plugin; no `tailwind.config.js`, the theme lives in `src/css/app.css`. | `tailwindcss`, `@tailwindcss/vite` |
| [Font Awesome](https://fontawesome.com) 7 (free, solid) | Icons, used as `<FaIcon icon="tree" />`. Only icons registered in `src/icons.js` are bundled. | `@fortawesome/fontawesome-svg-core`, `@fortawesome/free-solid-svg-icons`, `@fortawesome/vue-fontawesome` |
| [Fontsource](https://fontsource.org) | Self-hosted fonts: Barlow (text), Spectral (headings), IBM Plex Mono (numbers). | `@fontsource/barlow`, `@fontsource/spectral`, `@fontsource/ibm-plex-mono` |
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
| `npm test` | Runs the unit tests once |
| `npm run test:watch` | Reruns the tests as you edit |
| `npm run import:relics` | Updates relic names, details and icons from Purrwikimania (see [Relic data and icons](#relic-data-and-icons)) |

**Recommended for VS Code:** the *Vue (Official)* extension, plus the *Vue.js devtools* browser extension for inspecting the store while the app runs.

## Deploy

Run `npm run build`, then upload the **contents** of `dist/` to any static host: Netlify, Cloudflare Pages, GitHub Pages, or a plain web server. Asset paths are relative (`base: './'` in `vite.config.js`) and pages use hash URLs (`/#/stars`), so it works from a sub-folder such as `https://you.github.io/relics/` with no server setup.

---

## How it's organised

```
src/
  data/            What the game has. Edit these to change the tracker's content.
    stats.json         the stat columns, in display order
    row-types.json     the kinds of row (Mythic, Complete set, 3-star …), in display order
    defaults.json      what a new visitor starts with: settings + default % per relic and set bonus
    regions.json       the regions (Verdantglade, Cinder Ridge …) with their heading icon and colour
    series.json        every relic series: name, region(s), game relic pools, colour, rows, box counts
    relics.json        GENERATED: the relic or set behind each box, with its details (don't edit)
    index.js           loads the JSON and builds lookups

  core/            Pure logic: no Vue, no DOM, unit-tested.
    model.js           counts, values, tick keys, totals, which rows are visible
    state.js           turning state into JSON and back, dropping anything invalid
    history.js         the undo stack
    format.js          percent formatting
    codec.js           export / import codes
    storage/           where progress is saved (localStorage today)

  stores/tracker.js  The Pinia store for the stat tracker: state, view flags, actions.

  router.js          The pages, and the main navigation built from them
  pages/             One component per page
    RelicStatsPage.vue   Relic Stat Tracker
    RelicStarsPage.vue   Relic Star Tracker (WIP)

  components/        Vue components. They read the store and call its actions; no logic.
    layout/          SiteHeader (logo + main nav), ThemeToggle, SiteFooter, PageHeader
    relic-stats/     ToolBar, QuickToolbar, ExportPanel, TotalsBar, StatTotal, SeriesList,
                     RegionHeading, SeriesGroup, SeriesRow, StatCell, RelicTick, RelicTooltip,
                     SettingsDrawer, StatValueInput
    ui/              BaseButton, IconButton, ToggleSwitch, TickBox, NumberInput, SideDrawer, WipBadge

  composables/     useTheme (light/dark), useInView (is an element on screen),
                   usePersistentRef (a small preference saved in localStorage),
                   useRelicTip (the one relic tooltip on the page)
  icons.js         the Font Awesome icons the site uses (only these are bundled)
  css/app.css      Tailwind import, design tokens (colours, fonts), small component styles
public/
  relics/          relic icons, <relic id>.webp (downloaded by the import script)
scripts/
  import-relics.mjs  fetches relic data and icons from Purrwikimania (npm run import:relics)
tests/             Vitest unit tests for core/ and the relic data
```

The rule that keeps it easy to change: **data in `data/`, logic in `core/`, wiring in the store, markup in components.**

### Saved state

Progress is one object (see `TrackerState` in `src/core/model.js`):

| Field | Meaning | Key format |
| --- | --- | --- |
| `on` | ticked boxes | `series-row-stat-index`, e.g. `syl-m-cr-0` |
| `n` | edited box counts | `series-row-stat` |
| `v` | edited stat values | `row-stat` for relic rows (`m-cr`), `s-row` for set rows (`s-ms`) |
| `x` | series left out of the totals | series id |
| `sb` | whether set bonuses count | |

View settings (`editMode`, `missingOnly`, `exportOpen`) live in the store and are not saved.

It's saved in localStorage under the key `relic-tracker`.

---

## Common changes

### Add a page
1. Create `src/pages/MyPage.vue`. Start from `RelicStarsPage.vue`, which uses `PageHeader` and a `card`.
2. Add a route in `src/router.js`:
   ```js
   { path: '/my-page', component: () => import('./pages/MyPage.vue'),
     meta: { nav: 'My Page', title: 'My Page', wip: true } },
   ```
   `meta.nav` puts it in the top navigation (in route order), `meta.title` sets the browser tab title, and `wip: true` shows a WIP badge. Remove `wip` when it's done.
3. If the page needs its own data or state, give it its own folder under `components/` and, if needed, its own store in `stores/`, following the relic-stats pattern.

### Add a relic series
Add an entry to `src/data/series.json`:

```json
{
  "id": "new1",
  "name": "New Series",
  "region": "harpadia",
  "color": "#674ea7",
  "rows": ["m", "ms", "m3", "ma", "l", "ls", "l3", "la"],
  "counts": {
    "m":  { "cr": 1, "db": 2 },
    "l3": { "bl": 2 }
  }
}
```

- `id`: short, lowercase letters and digits only, unique, and **never changed later** (saved ticks use it).
- `region`: a region `id` from `regions.json`. For a series shared by two regions use a list, e.g. `["aqualis", "loong-haven"]`. Series that are next to each other in the file and share a region appear under one heading.
- `note` (optional): a short line shown next to the name, e.g. `"Shared with Celestial Crafts"`.
- `color`: the bar beside the series name; any CSS background, including a `linear-gradient(...)`.
- `rows`: which row types the series shows. They always display in `row-types.json` order.
- `pools`: the game's relic pool id(s) for the series, used by the relic import to find its relics and sets (see the `pools` list in Purrwikimania's `relics.json`, e.g. `11` is Sylvan Relics). Shared set series list both pools, e.g. `[11, 21]`. Leave it out and the boxes stay plain checkboxes.
- `counts`: boxes per row per stat. Leave out zeros. With `pools` set, `npm run import:relics -- --sync-counts` fills these in from the wiki.

Then run `npm run import:relics` to bind its relics and download their icons. Existing progress and export codes keep working.

### Relic data and icons
Each box shows the relic (or, on set rows, the set's four relics) it stands for, greyed out until ticked. Hovering or focusing it shows the name, quality, element, effect at level 1, set and source; a set shows its relics and all three bonuses, with the row's bonus highlighted.

This comes from [Purrwikimania's relic gallery](https://www.purrwikimania.com/relics): `scripts/import-relics.mjs` downloads its relic data, writes `src/data/relics.json`, and saves the icons to `public/relics/`. Re-run it after a game update:

| Command | What it does |
| --- | --- |
| `npm run import:relics` | Rebinds every box and downloads icons that aren't saved yet |
| `npm run import:relics -- --sync-counts` | Also corrects box counts in `series.json` to match the wiki |
| `npm run import:relics -- --refresh` | Downloads every icon again |
| `npm run import:relics -- --all-images` | Also downloads icons of relics the tracker doesn't use (all ~1,400) |

How a box is matched: a relic row (Mythic, Legendary) takes the relics of that quality from the series' pools whose effect is the box's stat. A set row takes the sets of that quality whose relics come from exactly the series' pools and whose bonus for that row (complete, 3-star, awakened) is the box's stat. Within a cell they're in game id order. Relics and sets that match no box (other stats, regions the tracker doesn't cover yet) are left out. The script prints any cell whose box count differs from the wiki. The maps from stat keys and row types to the game's names (`STAT_PROPS`, `ROWS`) are at the top of the script; add to them when adding a stat or row type.

A box with no relic bound, for example one added with Edit box counts, shows as a plain checkbox.

### Add or change a region
Edit `src/data/regions.json`:

```json
{ "id": "new-region", "name": "New Region", "icon": "tree", "color": "#38761d" }
```

`icon` is a Font Awesome icon name (free, solid; browse at https://fontawesome.com/search?ic=free). If it isn't used anywhere yet, register it in `src/icons.js`: import it (`faTree` for `"tree"`) and add it to `library.add(...)`. An icon that isn't registered shows nothing, and the browser console says which name is missing.

### Use an icon
`<FaIcon icon="sliders" />` works in any component. Register new icons in `src/icons.js` as above. For an icon-only button with a hover tooltip, use `<IconButton icon="…" label="…" />` from `components/ui/`.

### Change how many boxes a cell has
Edit `counts` in `series.json` (or let `npm run import:relics -- --sync-counts` do it). Ticks saved in the browser keep working. An export code made before the change still loads, but skips that one series and says so.

### Change the defaults
Everything a first-time visitor (or anyone without saved progress) starts with is in `src/data/defaults.json`:

```json
{
  "setBonuses": true,          // count set bonuses in the totals
  "excludedSeries": [],        // series ids left out of the totals, e.g. ["vc", "ac"]
  "missingOnly": false,        // start with "Missing only" on
  "editMode": false,           // start with "Edit counts" on
  "statValues": {
    "relic": { "m": { "cr": 5, … }, "l": { … } },   // % per relic, per stat
    "set":   { "ms": 1.2, … }                          // % per set bonus
  }
}
```

(JSON has no comments; they are only here to explain.) Use `null` in `statValues` for "no value yet", shown with a dashed outline. Rebuild (`npm run build`) after editing; `npm run dev` picks changes up straight away.

Saved progress wins over the defaults: values a visitor typed in, their Count switches and their Set bonuses setting stay as they are. The new default values apply to every stat value they haven't edited.

### Add a stat column
1. Add `{ "key": "xx", "label": "New stat" }` to `src/data/stats.json`. The key is two lowercase letters, never changed later.
2. Add a default for it under each relic row in `statValues.relic` in `defaults.json`.
3. Add counts for it in `series.json` where relevant.
4. Map its key to the game's property name in `STAT_PROPS` in `scripts/import-relics.mjs`, then run `npm run import:relics`.

It shows up automatically in the totals bar, in every row that has boxes for it, and in Settings. Adding a stat changes the box order inside a series, so export codes made earlier will skip series that gained boxes for it.

### Add a row type
Add to `src/data/row-types.json`:
- `"kind": "relic"`: values are set per stat, like Mythic. Also add an entry under `statValues.relic` in `defaults.json` and a `valueLabel`, such as "Each epic relic".
- `"kind": "set"`: one value for the whole row. Add it under `statValues.set` in `defaults.json`.

`tone` picks the row background. It must be one of the `--color-tone-*` tokens in `src/css/app.css` (add a new token there and in the `TONES` map in `SeriesRow.vue` if needed). Then list the key in the `rows` of the series that have it. To bind relics to it, add it to `ROWS` in `scripts/import-relics.mjs` (its quality, and the set bonus for set rows) and run `npm run import:relics`.

### Add a feature
1. **Logic:** write a pure function in `src/core/` and a test for it in `tests/`.
2. **State:** if it changes saved data, add an action to `src/stores/tracker.js` that goes through `change(...)`, so undo and saving work automatically. If it is a view setting, add a `ref` to the store.
3. **UI:** add or extend a component in `src/components/relic-stats/` that calls the action. Reuse `ui/` pieces. Rarely used options belong in `SettingsDrawer.vue` rather than the toolbar. A toolbar action usually belongs in both `ToolBar.vue` (text button) and `QuickToolbar.vue` (icon button).

Example: a "hide finished series" toggle would be a `hideDone` ref in the store, a check in `SeriesList.vue`'s `groups`, and a `BaseButton` with `:pressed` in `ToolBar.vue`.

### Restyle
Colours and fonts are tokens in the `@theme` block of `src/css/app.css`: page structure (`ground`, `surface`, `raised`, `line`), text (`ink`, `muted`, `faint`), accents (`gold`, `blue`, `warn`) and rarities (`mythic`, `legendary`). Each is written as `light-dark(light, dark)`. The moon/sun button in the header switches theme and remembers the choice. Without a choice, the visitor's system setting applies.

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
