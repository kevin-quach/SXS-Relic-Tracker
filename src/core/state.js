/**
 * Turning untrusted saved data (localStorage, export codes) into a clean TrackerState.
 */
import { defaultState, maxStar, relicKey, switchable } from './model.js';

const alt = (xs) => xs.join('|');

/** Patterns for the keys of edited counts (`n`), edited values (`v`) and stars (`st`), built from the data. */
export function keyPatterns(data) {
  const keys = (kind) => alt(data.rowTypes.filter((r) => !kind || r.kind === kind).map((r) => r.key));
  const stats = alt(data.stats.map((s) => s.key));
  return {
    count: new RegExp(`^[a-z0-9]+-(${keys()})-(${stats})$`),
    value: new RegExp(`^(${keys()})-(${stats})$`),
    star: new RegExp(`^[a-z0-9]+-(${keys('relic')})-(${stats})-\\d+$`),
  };
}

/** Star levels: keep whole numbers from 1 to the max, on known relic box keys. */
export function pickStars(data, o, re = keyPatterns(data).star) {
  const max = maxStar(data);
  return Object.fromEntries(
    Object.entries(pickNumbers(o, re)).filter(([, v]) => Number.isInteger(v) && v >= 1 && v <= max),
  );
}

/**
 * Stars of collected relics with no box (`r`): relic ids (digits) with a whole star level from 0 to the max. A relic
 * that has a box is dropped: its box is its one record.
 */
export function pickRelicStars(data, o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
  const max = maxStar(data);
  return Object.fromEntries(
    Object.entries(o).filter(([id, v]) => /^\d+$/.test(id) && Number.isInteger(v) && v >= 0 && v <= max && !relicKey(data, id)),
  );
}

/** Keep only entries whose key matches and whose value is a finite number or null. */
export function pickNumbers(o, re) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
  return Object.fromEntries(Object.entries(o).filter(([k, v]) => re.test(k) && (v === null || Number.isFinite(v))));
}

/** A list of keys → `{ key: 1 }`, keeping only those that pass the test. */
const toSet = (list, ok) => Object.fromEntries((Array.isArray(list) ? list : []).filter(ok).map((k) => [k, 1]));

/** State → plain JSON-safe object (lists instead of `{ key: 1 }` maps). */
export function serialize(s) {
  return { on: Object.keys(s.on).sort(), n: s.n, v: s.v, st: s.st, x: Object.keys(s.x).sort(), sb: s.sb, r: s.r };
}

/** Saved object → clean state. Anything unrecognised is dropped; missing fields use the defaults. */
export function deserialize(data, d) {
  const base = defaultState(data);
  if (!d || typeof d !== 'object') return base;
  const re = keyPatterns(data);
  const on = toSet(d.on, (k) => typeof k === 'string');
  return {
    on,
    n: pickNumbers(d.n, re.count),
    v: pickNumbers(d.v, re.value),
    st: Object.fromEntries(Object.entries(pickStars(data, d.st, re.star)).filter(([k]) => on[k])),
    x: Array.isArray(d.x) ? toSet(d.x, (k) => switchable(data, k)) : base.x,
    sb: typeof d.sb === 'boolean' ? d.sb : base.sb,
    r: pickRelicStars(data, d.r),
  };
}
