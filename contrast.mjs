export const thresholds = Object.freeze({aaNormal:4.5, aaLarge:3, aaaNormal:7, aaaLarge:4.5});

export function normalizeHex(value) {
  if(typeof value !== 'string') return null;
  const hex = value.trim().replace(/^#/, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex)) return null;
  return '#' + (hex.length === 3 ? [...hex].map((c) => c.repeat(2)).join('') : hex).toUpperCase();
}

export function luminance(value) {
  const hex = normalizeHex(value);
  if (!hex) throw new TypeError('Expected an opaque three- or six-digit sRGB hex color');
  const channels = hex.slice(1).match(/../g).map(c => Number.parseInt(c,16) / 255);
  const [r,g,b]=channels.map(c => c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4);
  return 0.2126*r+0.7152*g+0.0722*b;
}

export function contrastRatio(first, second) {
  const a = luminance(first), b = luminance(second);
  return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
}

export function levels(ratio) {
  return Object.fromEntries(Object.entries(thresholds).map(([name, minimum]) => [name, ratio >= minimum]));
}

export function displayRatio(ratio) {
  return (Math.floor(ratio*100)/100).toFixed(2) + ':1';
}
