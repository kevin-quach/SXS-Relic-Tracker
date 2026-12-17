/**
 * Imports relic names, details and icons from Purrwikimania (https://www.purrwikimania.com/relics)
 * and binds them to the tick boxes in src/data/series.json.
 *
 *   npm run import:relics                 writes src/data/relics.json, downloads missing icons
 *   npm run import:relics -- --all-images also downloads icons of relics the tracker doesn't use
 *   npm run import:relics -- --refresh    downloads every icon again, even ones already saved
 *   npm run import:relics -- --sync-counts  also sets the box counts in series.json to what the wiki has
 *
 * How a box is matched: each series lists its relic pools in series.json ("pools", the game's pool ids,
 * see POOLS below). A relic row ("m", "l") takes that pool's relics of the row's quality whose effect is the
 * box's stat, in id order. A set row ("ms", "l3", ...) takes the sets of the row's quality whose relics all
 * come from exactly those pools and whose bonus for that row is the box's stat. Relics and sets that match
 * no box are left out. Counts that differ from series.json are reported (or fixed, with --sync-counts).
 */
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const SITE = 'https://www.purrwikimania.com';
const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const args = new Set(process.argv.slice(2));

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
  ls: { quality: 'Orange', bonus: 'FullCollected' },
  l3: { quality: 'Orange', bonus: 'FullThreeStar' },
  la: { quality: 'Orange', bonus: 'FullMaxStar' },
};
const BONUS_LABELS = { FullCollected: 'Complete set', FullThreeStar: '3-star', FullMaxStar: 'Awakened' };

const exists = (p) => access(p).then(() => true, () => false);
async function get(url, as = 'json') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`);
  return as === 'json' ? res.json() : Buffer.from(await res.arrayBuffer());
}

const wiki = await get(`${SITE}/assets/relics.json`);
const series = JSON.parse(await readFile(root('src/data/series.json'), 'utf8'));

const propName = (p) => wiki.props[p]?.name ?? p;
// A property's value as shown in game: percentages are stored ×100.
const show = (p, raw) => (wiki.props[p]?.pct ? `${+(raw / 100).toFixed(2)}%` : `${raw}`);
const relicById = new Map(wiki.relics.map((r) => [r.id, r]));
const poolsOfSet = (set) => [...new Set(set.r.map((id) => relicById.get(id)?.pool))].sort((a, b) => a - b);
const samePools = (a, b) => a.length === b.length && a.every((p, i) => p === b[i]);

/** The details shown for a relic, at level 1 with no stars. */
function relicInfo(r) {
  const level1 = wiki.curves[r.cv]?.['1'] ?? {};
  const effect = r.ep[0] ? `${propName(r.ep[0])} +${show(r.ep[0], level1[r.ep[0]] ?? 0)}` : '';
  const set = wiki.sets.find((s) => s.id === r.set);
  return {
    name: r.n,
    quality: wiki.qualName[r.q],
    element: wiki.elName[r.el],
    elementStat: r.sp[0] ? `${propName(r.sp[0])} ${show(r.sp[0], level1[r.sp[0]] ?? 0)}` : '',
    effect,
    set: set?.n ?? '',
    from: [wiki.maps[wiki.pools[r.pool]?.map], wiki.pools[r.pool]?.n, r.reg && wiki.regions[r.reg] && `shards drop in ${wiki.regions[r.reg]}`]
      .filter(Boolean)
      .join(' · '),
  };
}

/** The details shown for a set: its relics and every bonus. */
function setInfo(s) {
  return {
    name: s.n,
    quality: wiki.qualName[s.q],
    element: wiki.elName[s.el],
    relics: s.r.map(String),
    bonuses: s.b.map(([cond, suit, props]) => ({
      label: BONUS_LABELS[cond] ?? cond,
      effect: props.map((p) => `${propName(p)} +${show(p, wiki.suit[suit]?.[p] ?? 0)}`).join(', '),
    })),
  };
}

const out = { source: `${SITE}/relics`, version: wiki.v, relics: {}, sets: {}, cells: {} };
const warnings = [];
const synced = [];

for (const s of series) {
  const pools = [...(s.pools || [])].sort((a, b) => a - b);
  if (!pools.length) {
    warnings.push(`${s.id}: no "pools" in series.json, skipped`);
    continue;
  }
  for (const row of s.rows) {
    const game = ROWS[row];
    if (!game) continue;
    for (const [stat, prop] of Object.entries(STAT_PROPS)) {
      let ids;
      if (game.bonus) {
        ids = wiki.sets
          .filter((x) => x.q === game.quality && samePools(poolsOfSet(x), pools))
          .filter((x) => x.b.some(([cond, , props]) => cond === game.bonus && props.includes(prop)))
          .map((x) => x.id);
      } else {
        ids = wiki.relics
          .filter((r) => r.q === game.quality && pools.includes(r.pool) && r.ep[0] === prop)
          .map((r) => r.id);
      }
      ids.sort((a, b) => a - b);
      const expected = s.counts[row]?.[stat] ?? 0;
      if (ids.length !== expected) {
        if (args.has('--sync-counts')) {
          const counts = (s.counts[row] ??= {});
          if (ids.length) counts[stat] = ids.length;
          else delete counts[stat];
          synced.push(`${s.id} ${row} ${stat}: ${expected} → ${ids.length}`);
        } else warnings.push(`${s.id} ${row} ${stat}: series.json has ${expected}, the wiki has ${ids.length}`);
      }
      if (!ids.length) continue;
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
}

await writeFile(root('src/data/relics.json'), JSON.stringify(out, null, 2) + '\n');
if (synced.length) await writeFile(root('src/data/series.json'), JSON.stringify(series, null, 2) + '\n');

// Icons
const dir = root('public/relics');
await mkdir(dir, { recursive: true });
const wanted = args.has('--all-images') ? wiki.relics.filter((r) => r.img).map((r) => r.id) : Object.keys(out.relics);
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
console.log(`Wiki data ${wiki.v}: bound ${boxes} boxes to ${Object.keys(out.sets).length} sets and ${Object.keys(out.relics).length} relics.`);
console.log(`Icons: ${downloaded} downloaded to public/relics/, ${wanted.length - downloaded} already there or failed.`);
if (synced.length) console.log(`\nUpdated ${synced.length} count(s) in series.json:\n  ${synced.join('\n  ')}`);
if (warnings.length) console.log(`\n${warnings.length} warning(s):\n  ${warnings.join('\n  ')}`);
