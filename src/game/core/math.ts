export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const random = (a: number, b: number) => a + Math.random() * (b - a);
export const pickOne = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
export const noise2 = (a: number, b: number) => {
  let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
/** Случайные числа, которые каждый раз одни и те же: одинаковые деревья при каждом запуске. */
export function seededRandom(s: number) {
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
