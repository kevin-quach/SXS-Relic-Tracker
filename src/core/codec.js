/**
 * Export / import codes, so progress can move between browsers and devices.
 *
 *   RELIC.<base64 JSON payload>.<checksum>
 *
 * payload = {
 *   t:  { [seriesId]: "<base64 bitmap>.<layout hash>" }   only series with at least one tick
 *   n?: edited counts, v?: edited values, st?: star levels, x?: series left out, sb?: set bonuses on/off
 * }
 *
 * Each series has its own bitmap plus a hash of its box layout, so adding a series, row or stat
 * never breaks existing codes. If one series' boxes changed since a code was made, only that
 * series is skipped on import, and its name is reported.
 */
import { keyPatterns, pickNumbers, pickRelicStars, pickStars } from './state.js';
import { defaultState, seriesKeys, switchable } from './model.js';

export const PREFIX = 'RELIC';

export const toBase64 = (u) => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const fromBase64 = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** FNV-1a 32-bit hash in base 36. A checksum against typos, not security. */
export function checksum(t) {
  let h = 2166136261;
  for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h.toString(36);
}

/** @param {import('./model.js').TrackerState} state @returns {string} */
export function encode(data, state) {
  const t = {};
  for (const g of data.series) {
    const keys = seriesKeys(data, state, g);
    if (!keys.some((k) => state.on[k])) continue;
    const bits = new Uint8Array(Math.ceil(keys.length / 8));
    keys.forEach((k, i) => state.on[k] && (bits[i >> 3] |= 1 << (i & 7)));
    t[g.id] = `${toBase64(bits)}.${checksum(keys.join())}`;
  }
  const x = Object.keys(state.x);
  const payload = {
    t,
    ...(Object.keys(state.n).length && { n: state.n }),
    ...(Object.keys(state.v).length && { v: state.v }),
    ...(Object.keys(state.st).length && { st: state.st }),
    ...(x.length && { x }),
    sb: state.sb,
    ...(Object.keys(state.r ?? {}).length && { r: state.r }),
  };
  const head = `${PREFIX}.${toBase64(new TextEncoder().encode(JSON.stringify(payload)))}`;
  return `${head}.${checksum(head)}`;
}

/**
 * @returns {{ state: import('./model.js').TrackerState, skipped: string[] } | null}  null when the code is not valid
 */
export function decode(text, data) {
  const p = String(text).replace(/\s+/g, '').split('.');
  if (p.length !== 3 || p[0] !== PREFIX || checksum(`${p[0]}.${p[1]}`) !== p[2]) return null;
  try {
    const q = JSON.parse(new TextDecoder().decode(fromBase64(p[1])));
    if (!q || typeof q !== 'object') return null;
    const re = keyPatterns(data);
    const state = {
      on: {},
      n: pickNumbers(q.n, re.count),
      v: pickNumbers(q.v, re.value),
      st: {},
      x: Object.fromEntries((Array.isArray(q.x) ? q.x : []).filter((id) => switchable(data, id)).map((id) => [id, 1])),
      sb: typeof q.sb === 'boolean' ? q.sb : defaultState(data).sb,
      r: pickRelicStars(data, q.r),
    };
    const skipped = [];
    for (const [id, packed] of Object.entries(q.t && typeof q.t === 'object' ? q.t : {})) {
      const g = data.seriesById[id];
      const [bits, hash] = String(packed).split('.');
      const keys = g ? seriesKeys(data, state, g) : [];
      if (!g || checksum(keys.join()) !== hash) {
        skipped.push(g ? g.name : id);
        continue;
      }
      const u = fromBase64(bits);
      keys.forEach((k, i) => (u[i >> 3] >> (i & 7)) & 1 && (state.on[k] = 1));
    }
    // Stars only for boxes that were loaded as ticked.
    state.st = Object.fromEntries(Object.entries(pickStars(data, q.st, re.star)).filter(([k]) => state.on[k]));
    return { state, skipped };
  } catch {
    return null;
  }
}
