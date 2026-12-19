/** 12.345 → "12.35%". Up to two decimals, thousands separators. */
export const percent = (x) => (Math.round(x * 100) / 100).toLocaleString('en', { maximumFractionDigits: 2 }) + '%';

/** A star level in words: "1 star", "5 stars", or "Awakened" at the top level (max). */
export const starLabel = (n, max) => (n === max ? 'Awakened' : `${n} star${n === 1 ? '' : 's'}`);
