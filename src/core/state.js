/**
 * Turning untrusted saved data (localStorage, export codes) into a clean TrackerState.
 */
import { defaultState } from './model.js';

const alt = (xs) => xs.join('|');

/** Patterns for the keys of edited counts (`n`) and edited values (`v`), built from the data. */
export function keyPatterns(data) {
  const keys = (kind) => alt(data.rowTypes.filter((r) => !kind || r.kind === kind).map((r) => r.key));
  const stats = alt(data.stats.map((s) => s.key));
  return {
    count: new RegExp(`^[a-z0-9]+-(${keys()})-(${stats})$`),
    value: new RegExp(`^(${keys('relic')})-(${stats})$|^s-(${keys('set')})$`),
  };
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
  return { on: Object.keys(s.on).sort(), n: s.n, v: s.v, x: Object.keys(s.x).sort(), sb: s.sb };
}

/** Saved object → clean state. Anything unrecognised is dropped; missing fields use the defaults. */
export function deserialize(data, d) {
  const base = defaultState(data);
  if (!d || typeof d !== 'object') return base;
  const re = keyPatterns(data);
  return {
    on: toSet(d.on, (k) => typeof k === 'string'),
    n: pickNumbers(d.n, re.count),
    v: pickNumbers(d.v, re.value),
    x: Array.isArray(d.x) ? toSet(d.x, (k) => k in data.seriesById) : base.x,
    sb: typeof d.sb === 'boolean' ? d.sb : base.sb,
  };
}
