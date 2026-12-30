/**
 * Syncs the tracker's game data with Purrwikimania (https://www.purrwikimania.com/relics), which is the
 * source of truth, and binds a relic or set to every box.
 *
 *   npm run import:relics                  sync: updates series.json, defaults.json (stat values) and
 *                                          relics.json, adds series the wiki has and we don't, downloads icons
 *   npm run import:relics -- --check       only reports where our data differs from the wiki (exit code 1 if it does)
 *   npm run import:relics -- --refresh     downloads every icon again, even ones already saved
 *
 * What it syncs, per series (matched to the wiki by "pools", the game's relic pool ids):
 *   name     the pool's name (series with one pool; shared set series keep their own name)
 *   rows     the row types that have at least one relic or set
 *   counts   how many relics / sets each row has per stat
 * and the default % of every row and stat (defaults.json statValues), at level 1 with no stars.
 * It also writes catalog.json, every relic for the Collection Tracker, and downloads every relic's icon.
 *
 * How a box is matched: a relic row ("m", "l") takes the series' relics of the row's quality whose effect
 * is the box's stat, in id order (only for series with one pool: shared series only hold the shared sets). A set row ("ms", "l3", ...) takes the sets of the row's quality whose
 * relics come from exactly the series' pools and whose bonus for that row is the box's stat.
 * Your own regions, notes and ids are never changed.
 */
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const SITE = 'https://www.purrwikimania.com';
const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const args = new Set(process.argv.slice(2));
const CHECK = args.has('--check');

// The game's property names for the tracker's stat keys (src/data/stats.json).
const STAT_PROPS = {
  cr: 'CritRatePercent',
  cd: 'CritPowerPercent',
  cs: 'CritAvoidPercent',
  ac: 'BlockAvoidPercent',
  bl: 'BlockPercent',
  be: 'BlockValuePercent',
  db: 'DmgAddPercent',
  dr: 'DmgReducePercent',
  hb: 'CureAddPercent',
};
// What each row type (src/data/row-types.json) is in the game: a quality, and for set rows the bonus.
const ROWS = {
  m: { quality: 'Gold' },
  ms: { quality: 'Gold', bonus: 'FullCollected' },
  m3: { quality: 'Gold', bonus: 'FullThreeStar' },
  ma: { quality: 'Gold', bonus: 'FullMaxStar' },
  l: { quality: 'Orange' },
  l3: { quality: 'Orange', bonus: 'FullThreeStar' },
  la: { quality: 'Orange', bonus: 'FullMaxStar' },
  e: { quality: 'Purple' },
  e3: { quality: 'Purple', bonus: 'FullThreeStar' },
};
const BONUS_LABELS = { FullCollected: 'Complete set', FullThreeStar: '3-star', FullMaxStar: 'Awakened' };

const exists = (p) => access(p).then(() => true, () => false);
const readJson = async (p) => JSON.parse(await readFile(root(p), 'utf8'));
const writeJson = (p, v) => writeFile(root(p), JSON.stringify(v, null, 2) + '\n');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const mostCommon = (xs) => {
  const n = new Map();
  for (const x of xs) n.set(x, (n.get(x) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0];
};
async function get(url, as = 'json') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`);
  return as === 'json' ? res.json() : Buffer.from(await res.arrayBuffer());
}

const wiki = await get(`${SITE}/assets/relics.json`);
const series = await readJson('src/data/series.json');
const defaults = await readJson('src/data/defaults.json');
const regions = await readJson('src/data/regions.json');

// Properties the wiki's list leaves out (it shows them by their game code): their in-game name.
const MISSING_PROPS = { CureAddPercent: { name: 'Healing Boost', pct: true } };
const prop = (p) => wiki.props[p] ?? MISSING_PROPS[p];
const propName = (p) => prop(p)?.name ?? p;
// A property's value as shown in game: percentages are stored ×100.
const pct = (raw) => +(raw / 100).toFixed(2);
const show = (p, raw) => (prop(p)?.pct ? `${pct(raw)}%` : `${raw}`);
const amount = (p, raw) => (prop(p)?.pct ? { value: pct(raw), unit: '%' } : { value: raw, unit: '' });
const relicById = new Map(wiki.relics.map((r) => [r.id, r]));
const poolsOfSet = (set) => [...new Set(set.r.map((id) => relicById.get(id)?.pool))].sort((a, b) => a - b);
const samePools = (a, b) => a.length === b.length && a.every((p, i) => p === b[i]);
const tracked = (r) => r.pool && r.ep[0] && Object.values(STAT_PROPS).includes(r.ep[0]);

const diffs = [];
const warnings = [];
const notes = [];

// ── Series the wiki has and we don't ────────────────────────────────────
const known = new Set(series.flatMap((s) => s.pools || []));
const usedIds = new Set(series.map((s) => s.id));
for (const [id, pool] of Object.entries(wiki.pools).sort((a, b) => a[1].o - b[1].o)) {
  if (known.has(+id)) continue;
  // A placeholder for one not out yet: added once the wiki has its relics.
  if (!wiki.relics.some((r) => r.pool === +id)) {
    notes.push(`"${pool.n}" (${wiki.maps[pool.map] ?? 'unknown region'}) has no relics on the wiki yet, so it isn't added`);
    continue;
  }
  const regionName = wiki.maps[pool.map];
  const region = regions.find((r) => r.name.toLowerCase() === regionName?.toLowerCase());
  if (!region) warnings.push(`region "${regionName}" is not in regions.json; add it, then run again`);
  const initials = slug(pool.n).split('-').map((w) => w[0]).join('');
  let sid = initials;
  for (let i = 2; usedIds.has(sid); i++) sid = `${initials}${i}`;
  usedIds.add(sid);
  series.push({ id: sid, name: pool.n, region: region?.id ?? slug(regionName ?? 'unknown'), pools: [+id], rows: [], counts: {} });
  diffs.push(`added series "${pool.n}" (id ${sid})`);
}

// ── Details shown in the tooltip ─────────────────────────────────────────
/** A relic, at level 1 with no stars. */
function relicInfo(r) {
  const level1 = wiki.curves[r.cv]?.['1'] ?? {};
  const set = wiki.sets.find((s) => s.id === r.set);
  return {
    name: r.n,
    quality: wiki.qualName[r.q],
    element: wiki.elName[r.el],
    // Unscaled numbers so the page can apply stars: { name, value, unit }.
    elementStat: r.sp[0] ? { name: propName(r.sp[0]), ...amount(r.sp[0], level1[r.sp[0]] ?? 0) } : null,
    effect: r.ep[0] ? `${propName(r.ep[0])} +${show(r.ep[0], level1[r.ep[0]] ?? 0)}` : '',
    set: set?.n ?? '',
    from: [wiki.maps[wiki.pools[r.pool]?.map], wiki.pools[r.pool]?.n, r.reg && wiki.regions[r.reg] && `shards drop in ${wiki.regions[r.reg]}`]
      .filter(Boolean)
      .join(' · '),
  };
}

/** A set: its relics and every bonus. */
function setInfo(s) {
  return {
    name: s.n,
    quality: wiki.qualName[s.q],
    relics: s.r.map(String),
    bonuses: s.b.map(([cond, suit, props]) => ({
      label: BONUS_LABELS[cond] ?? cond,
      effect: props.map((p) => `${propName(p)} +${show(p, wiki.suit[suit]?.[p] ?? 0)}`).join(', '),
    })),
  };
}

// ── Bind boxes, sync names, rows and counts ──────────────────────────────
const out = { source: `${SITE}/relics`, version: wiki.v, stars: [], values: {}, relics: {}, sets: {}, cells: {} };
const rowOrder = Object.keys(ROWS);

for (const s of series) {
  const pools = [...(s.pools || [])].sort((a, b) => a - b);
  if (!pools.length) {
    warnings.push(`${s.id}: no "pools" in series.json, so it can't be checked`);
    continue;
  }
  const counts = {};
  for (const [row, game] of Object.entries(ROWS)) {
    for (const [stat, prop] of Object.entries(STAT_PROPS)) {
      const ids = (
        game.bonus
          ? wiki.sets
              .filter((x) => x.q === game.quality && samePools(poolsOfSet(x), pools))
              .filter((x) => x.b.some(([cond, , props]) => cond === game.bonus && props.includes(prop)))
          : pools.length > 1
            ? []
            : wiki.relics.filter((r) => r.q === game.quality && r.pool === pools[0] && r.ep[0] === prop)
      )
        .map((x) => x.id)
        .sort((a, b) => a - b);
      if (!ids.length) continue;
      (counts[row] ??= {})[stat] = ids.length;
      ((out.cells[s.id] ??= {})[row] ??= {})[stat] = ids.map(String);
      for (const id of ids) {
        if (game.bonus) {
          const set = wiki.sets.find((x) => x.id === id);
          out.sets[id] = setInfo(set);
          for (const r of set.r) out.relics[r] ??= relicInfo(relicById.get(r));
        } else out.relics[id] = relicInfo(relicById.get(id));
      }
    }
  }
  const rows = rowOrder.filter((r) => counts[r]);
  const name = pools.length === 1 ? wiki.pools[pools[0]]?.n ?? s.name : s.name;

  if (name !== s.name) diffs.push(`${s.id}: name "${s.name}" → "${name}"`);
  if (!same(rows, s.rows)) diffs.push(`${s.id}: rows [${s.rows}] → [${rows}]`);
  for (const row of new Set([...Object.keys(s.counts), ...rows])) {
    for (const stat of Object.keys(STAT_PROPS)) {
      const a = s.counts[row]?.[stat] ?? 0;
      const b = counts[row]?.[stat] ?? 0;
      if (a !== b) diffs.push(`${s.id}: ${row} ${stat} count ${a} → ${b}`);
    }
  }
  // Ordered like row-types / stats, so the file stays readable.
  s.name = name;
  s.rows = rows;
  s.counts = Object.fromEntries(rows.map((r) => [r, Object.fromEntries(Object.keys(STAT_PROPS).filter((k) => counts[r][k]).map((k) => [k, counts[r][k]]))]));
}

// ── Default % per row and stat, at level 1 with no stars ─────────────────
for (const [row, game] of Object.entries(ROWS)) {
  const values = {};
  if (game.bonus) {
    const suit = mostCommon(wiki.sets.filter((x) => x.q === game.quality).flatMap((x) => x.b.filter(([c]) => c === game.bonus).map(([, code]) => code)));
    for (const [stat, prop] of Object.entries(STAT_PROPS)) values[stat] = wiki.suit[suit]?.[prop] != null ? pct(wiki.suit[suit][prop]) : null;
  } else {
    const relics = wiki.relics.filter((r) => r.q === game.quality && tracked(r));
    const curve = mostCommon(relics.map((r) => r.cv));
    if (new Set(relics.map((r) => r.cv)).size > 1) warnings.push(`${row}: relics use more than one value curve; using ${curve}`);
    for (const [stat, prop] of Object.entries(STAT_PROPS)) {
      const raw = wiki.curves[curve]?.['1']?.[prop];
      values[stat] = raw != null ? pct(raw) : null;
    }
  }
  out.values[row] = values;
}
for (const row of rowOrder) {
  for (const stat of Object.keys(STAT_PROPS)) {
    const a = defaults.statValues?.[row]?.[stat] ?? null;
    const b = out.values[row][stat];
    if (a !== b) diffs.push(`default value ${row} ${stat}: ${a} → ${b}`);
  }
}

// ── Star multipliers (0★ … 5★, then awakened) ────────────────────────────
const starCode = mostCommon(wiki.relics.filter(tracked).map((r) => r.sc));
const starTable = wiki.star[starCode] ?? {};
out.stars = Object.keys(starTable)
  .map(Number)
  .sort((a, b) => a - b)
  .map((n) => (starTable[n][STAT_PROPS.cr] ?? 10000) / 10000);
for (const [stat, prop] of Object.entries(STAT_PROPS)) {
  const own = Object.keys(starTable).sort((a, b) => a - b).map((n) => (starTable[n][prop] ?? 10000) / 10000);
  if (out.values.m[stat] != null && !same(own, out.stars)) warnings.push(`stars: ${stat} scales differently from crit rate`);
}

// ── The Collection Tracker's catalog: every relic, with what it takes to work out its value ─────────
// Its value at any relic level, season level and star (core/collection/value.js, as the wiki's relic page does it).
const catalog = (() => {
  const seriesOfPool = new Map(series.filter((s) => s.pools?.length === 1).map((s) => [s.pools[0], s.id]));
  const setName = new Map(wiki.sets.map((s) => [s.id, s.n]));
  const relics = [...wiki.relics]
    .sort((a, b) => a.id - b.id)
    .map((r) => ({
      id: String(r.id),
      name: r.n,
      quality: wiki.qualName[r.q] ?? r.q,
      element: wiki.elName[r.el] ?? r.el,
      series: seriesOfPool.get(r.pool) ?? null,
      prop: r.ep[0] ?? null,
      elementProp: r.sp[0] ?? null,
      cv: r.cv,
      sc: r.sc,
      ...(r.set && setName.has(r.set) && { set: setName.get(r.set) }),
      ...(r.npc && { npc: r.npc }),
      ...(r.task && { task: { per: r.task.per, max: r.task.max, hits: r.task.hits ?? [], tpl: r.tpl } }),
      ...(!r.img && { noImage: true }),
    }));
  const used = new Set(relics.flatMap((r) => [r.prop, r.elementProp]).filter(Boolean));
  const pick = (row) => Object.fromEntries([...used].filter((p) => row?.[p] != null).map((p) => [p, row[p]]));
  const table = (t, upTo = Infinity) =>
    Object.fromEntries(
      Object.entries(t).map(([id, rows]) => [id, Object.fromEntries(Object.entries(rows).filter(([lv]) => +lv <= upTo).map(([lv, row]) => [lv, pick(row)]))]),
    );
  return {
    source: `${SITE}/relics`,
    version: wiki.v,
    maxLevel: wiki.maxLv,
    props: Object.fromEntries([...used].sort().map((p) => [p, { name: propName(p).trim(), pct: !!prop(p)?.pct }])),
    curves: table(Object.fromEntries(Object.entries(wiki.curves).filter(([id]) => relics.some((r) => String(r.cv) === id))), wiki.maxLv),
    bless: table(wiki.bless),
    star: table(wiki.star),
    seasons: wiki.fams.map((f) => ({ id: f.cls, name: f.name, max: f.max })),
    npcRate: Object.fromEntries(Object.entries(wiki.npcRate).map(([q, v]) => [wiki.qualName[q] ?? q, v])),
    relics,
  };
})();
const oldCatalog = await readJson('src/data/catalog.json').catch(() => null);
if (!oldCatalog) diffs.push('catalog.json is missing');
else {
  const { version: _a, ...a } = oldCatalog;
  const { version: _b, ...b } = catalog;
  if (!same(a, b)) diffs.push(`catalog.json differs from the wiki (${oldCatalog.relics.length} → ${catalog.relics.length} relics)`);
}

// ── Write ────────────────────────────────────────────────────────────────
if (CHECK) {
  console.log(diffs.length ? `Our data differs from the wiki (${wiki.v}) in ${diffs.length} place(s):\n  ${diffs.join('\n  ')}` : `Our data matches the wiki (${wiki.v}).`);
  if (notes.length) console.log(`\n${notes.join('\n')}`);
if (warnings.length) console.log(`\n${warnings.length} warning(s):\n  ${warnings.join('\n  ')}`);
  process.exit(diffs.length ? 1 : 0);
}

defaults.statValues = out.values;
await writeJson('src/data/series.json', series);
await writeJson('src/data/defaults.json', defaults);
await writeJson('src/data/relics.json', out);
await writeJson('src/data/catalog.json', catalog);

const dir = root('public/relics');
await mkdir(dir, { recursive: true });
// Every relic's icon: the Collection Tracker lists them all.
const wanted = wiki.relics.filter((r) => r.img).map((r) => r.id);
let downloaded = 0;
for (const id of wanted) {
  const file = `${dir}/${id}.webp`;
  if (!args.has('--refresh') && (await exists(file))) continue;
  try {
    await writeFile(file, await get(`${SITE}/assets/relics/${id}.webp`, 'bytes'));
    downloaded++;
  } catch (e) {
    warnings.push(`icon ${id}: ${e.message}`);
  }
}

const boxes = Object.values(out.cells).flatMap((rows) => Object.values(rows).flatMap((c) => Object.values(c))).flat().length;
console.log(`Synced with wiki data ${wiki.v}: ${series.length} series, ${boxes} boxes, ${Object.keys(out.sets).length} sets, ${Object.keys(out.relics).length} relics.`);
console.log(`Icons: ${downloaded} downloaded to public/relics/ (${wanted.length} in use).`);
if (diffs.length) console.log(`\nChanged ${diffs.length} thing(s) to match the wiki:\n  ${diffs.join('\n  ')}`);
if (notes.length) console.log(`\n${notes.join('\n')}`);
if (warnings.length) console.log(`\n${warnings.length} warning(s):\n  ${warnings.join('\n  ')}`);
