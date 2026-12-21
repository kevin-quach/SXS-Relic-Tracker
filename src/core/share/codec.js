/**
 * Share links: a read-only snapshot of a collection, small enough to paste in a chat (Discord's 2,000-character limit),
 * since the site has no server and the link carries everything.
 *
 *   S1.<base64url bytes>.<checksum>        (S1 is the format version: a new format gets S2, never a change to S1)
 *
 * The bytes are one bit stream:
 *   version (8), flags (8: bit 0 set bonuses on), date (16: days since DAY0), name and server (8-bit byte length,
 *   then UTF-8), the number of relic series (8), then per relic series the tracker counts (not switched off):
 *     its id (8-bit length, then ASCII), a 16-bit hash of its box layout, the byte length of its boxes (8), then
 *     its boxes: a bit per box (seriesKeys order), and 3 bits of stars for each collected relic box (0–6, 6 =
 *     awakened), padded to a whole byte. The length lets a relic series that can't be read be stepped over.
 *
 * Counts and stat values edited on the admin page aren't shared: a share always uses the site's own. A relic series
 * whose boxes changed since the link was made (or that no longer exists) is skipped, and named in `skipped`.
 */
import { checksum, fromBase64, toBase64 } from '../codec.js';
import { defaultState, isSetRow, maxStar, rowsOf, seriesKeys, starOf, tickKeys } from '../model.js';

export const SHARE_PREFIX = 'S1';
const VERSION = 1;
/** The most characters a name or server can have in a share. */
export const NAME_MAX = 32;
export const SERVER_MAX = 24;
/** Dates are stored as whole days since this one (UTC), so two bytes last until 2204. */
const DAY0 = Date.UTC(2025, 0, 1);
const DAY_MS = 86_400_000;
const STAR_BITS = 3; // enough for 0–6

/** Text trimmed and cut to at most `max` characters (whole characters, so an emoji is never split). */
export const clip = (text, max) => Array.from(String(text ?? '').trim()).slice(0, max).join('').trim();

/** A relic series' box layout as 16 bits: a link made before its boxes changed is skipped rather than misread. */
const layoutHash = (keys) => parseInt(checksum(keys.join()), 36) & 0xffff;

/** Which of a series' boxes are relics (they carry stars), in seriesKeys order. */
const relicFlags = (data, state, series) =>
  rowsOf(data, series).flatMap((r) => tickKeys(data, state, series, r).map(() => !isSetRow(data, r)));

class BitWriter {
  bytes = [];
  bit = 0;
  write(value, n) {
    for (let i = n - 1; i >= 0; i--) {
      if (this.bit % 8 === 0) this.bytes.push(0);
      if ((value >> i) & 1) this.bytes[this.bytes.length - 1] |= 0x80 >> this.bit % 8;
      this.bit++;
    }
  }
  /** Bytes as they are, after an 8-bit count of them. */
  chunk(u) {
    this.write(u.length, 8);
    u.forEach((b) => this.write(b, 8));
  }
  text(s) {
    this.chunk(new TextEncoder().encode(s));
  }
}

class BitReader {
  constructor(bytes) {
    this.bytes = bytes;
    this.bit = 0;
  }
  read(n) {
    let v = 0;
    for (let i = 0; i < n; i++, this.bit++) {
      const byte = this.bytes[this.bit >> 3];
      if (byte === undefined) throw new RangeError('share link too short');
      v = (v << 1) | ((byte >> (7 - (this.bit & 7))) & 1);
    }
    return v;
  }
  /** The bytes after an 8-bit count of them. */
  chunk() {
    const n = this.read(8);
    return Uint8Array.from({ length: n }, () => this.read(8));
  }
  text() {
    return new TextDecoder().decode(this.chunk());
  }
}

/**
 * The share link's code for a collection.
 * @param {{ name?: string, server?: string, date?: Date }} meta
 */
export function encodeShare(data, state, { name = '', server = '', date = new Date() } = {}) {
  const w = new BitWriter();
  w.write(VERSION, 8);
  w.write(state.sb ? 1 : 0, 8);
  w.write(Math.max(0, Math.floor((date.getTime() - DAY0) / DAY_MS)), 16);
  w.text(clip(name, NAME_MAX));
  w.text(clip(server, SERVER_MAX));
  // Every relic series the tracker counts, with the site's own counts (admin edits aren't shared).
  const site = { ...state, n: {} };
  const tracked = data.series.filter((s) => !state.x[s.id]);
  w.write(tracked.length, 8);
  for (const s of tracked) {
    const keys = seriesKeys(data, site, s);
    const relic = relicFlags(data, site, s);
    const boxes = new BitWriter();
    keys.forEach((k) => boxes.write(state.on[k] ? 1 : 0, 1));
    keys.forEach((k, i) => state.on[k] && relic[i] && boxes.write(starOf(data, state, k), STAR_BITS));
    w.text(s.id);
    w.write(layoutHash(keys), 16);
    w.chunk(boxes.bytes);
  }
  const head = `${SHARE_PREFIX}.${toBase64(Uint8Array.from(w.bytes))}`;
  return `${head}.${checksum(head)}`;
}

/**
 * A share link's collection, or null when the code isn't a valid share.
 *   state: the tracker's state shape (so the core functions work on it), with only the shared relic series counted
 *   meta: { name, server, date }; skipped: names (or ids) of relic series that couldn't be read
 * @returns {{ state: import('../model.js').TrackerState, meta: { name: string, server: string, date: Date }, skipped: string[] } | null}
 */
export function decodeShare(code, data) {
  const p = String(code ?? '').replace(/\s+/g, '').split('.');
  if (p.length !== 3 || p[0] !== SHARE_PREFIX || checksum(`${p[0]}.${p[1]}`) !== p[2]) return null;
  try {
    const r = new BitReader(fromBase64(p[1]));
    if (r.read(8) !== VERSION) return null;
    const flags = r.read(8);
    const date = new Date(DAY0 + r.read(16) * DAY_MS);
    const meta = { name: clip(r.text(), NAME_MAX), server: clip(r.text(), SERVER_MAX), date };
    const state = { ...defaultState(data), sb: !!(flags & 1) };
    state.x = Object.fromEntries(data.series.map((s) => [s.id, 1]));
    const skipped = [];
    const max = maxStar(data);
    for (let n = r.read(8); n > 0; n--) {
      const id = r.text();
      const hash = r.read(16);
      const boxes = new BitReader(r.chunk());
      const s = data.seriesById[id];
      const keys = s ? seriesKeys(data, state, s) : [];
      if (!s || layoutHash(keys) !== hash) {
        skipped.push(s ? s.name : id);
        continue;
      }
      delete state.x[id];
      const relic = relicFlags(data, state, s);
      const on = keys.map(() => boxes.read(1) === 1);
      keys.forEach((k, i) => on[i] && (state.on[k] = 1));
      keys.forEach((k, i) => {
        if (!on[i] || !relic[i]) return;
        const st = boxes.read(STAR_BITS);
        if (st >= 1 && st <= max) state.st[k] = st;
      });
    }
    return { state, meta, skipped };
  } catch {
    return null;
  }
}
