/** 12.345 → "12.35%". Up to two decimals, thousands separators. */
export const percent = (x) => (Math.round(x * 100) / 100).toLocaleString('en', { maximumFractionDigits: 2 }) + '%';
