import { noise2, seededRandom } from '@/game/core/math';
import { context, makeSprite } from '@/game/core/pixels';
import type { Brush, Sprite } from '@/game/types';

/** Вид голого дерева: цвета коры, ствола, толщина и доля высоты. */
interface TreeLook {
  c?: string;
  c2?: string;
  trunk?: string;
  w?: number;
  k?: number;
}
/* маленькое дерево для фона */
export function bareBg(p: Brush, x: number, b: number, h: number, o: TreeLook = {}) {
  x = Math.round(x);
  b = Math.round(b);
  h = Math.round(h);
  if (h > 38) {
    limbs(p, x + 1, b, h, x * 3 + 7, o);
    return;
  }
  const sd = x * 7 + b * 13,
    c = o.c || '#57463f',
    c2 = o.c2 || '#7c6a64',
    tw = h > 20 ? 2 : 1,
    hh = Math.round(h * 0.6);
  p(x, b - hh, tw, hh, o.trunk || c);
  if (o.trunk) for (let y = b - hh + 2; y < b; y += 3) p(x + (y & 1) * (tw - 1), y, 1, 1, '#2a2a2a');
  p(x, b - h, 1, h - hh, c2);
  const n = Math.max(4, Math.round(h / 4));
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1,
      y0 = b - h * (0.3 + (0.6 * i) / n),
      len = Math.max(2, Math.round(h * (0.36 - (0.22 * i) / n) * (0.8 + noise2(sd, i) * 0.5))),
      sl = 0.6 + noise2(sd, i + 50) * 0.6;
    for (let t = 1; t <= len; t++) {
      const X = x + (s > 0 ? tw - 1 : 0) + s * t,
        Y = Math.round(y0 - t * sl);
      p(X, Y, 1, 1, t < len * 0.45 ? c : c2);
      if (t === Math.round(len * 0.55)) {
        const u = Math.max(1, Math.round(len * 0.45));
        p(X, Y - u, 1, u, c2);
      }
      if (h >= 12 && noise2(X, Y) > 0.5) p(X, Y - 1, 1, 1, '#f2f7ff');
    }
  }
}
/* большое дерево: ветки ветвятся */
export function limbs(p: Brush, x: number, b: number, h: number, sd: number, o: TreeLook = {}) {
  const R = seededRandom((sd % 9973) + 11),
    c = o.c || '#4c3a2e',
    c2 = o.c2 || '#6c584a',
    tr = o.trunk;
  const seg = (x: number, y: number, a: number, len: number, th: number, lv: number) => {
    const n = Math.max(2, Math.round(len));
    for (let i = 0; i < n; i++) {
      const w = Math.max(1, Math.round(th * (1 - (i / n) * 0.4)));
      const X = Math.round(x - w / 2),
        Y = Math.round(y);
      p(X, Y, w, 1, tr && w > 1 ? tr : w > 1 ? c : c2);
      if (w > 3) p(X, Y, 1, 1, tr ? '#ffffff' : '#7a6450');
      if (tr && w > 1 && Y % 5 === 0) p(X + (Y % 2), Y, Math.max(1, w - 1), 1, '#2a2a2a');
      x += Math.sin(a);
      y -= Math.cos(a);
      a += (R() - 0.5) * 0.1;
      if (lv > 0 && lv < 4 && (i === Math.round(n * 0.45) || i === Math.round(n * 0.75)) && len > 7) {
        const s = (i === Math.round(n * 0.45)) === R() < 0.5 ? 1 : -1;
        seg(x, y, a + s * (0.6 + R() * 0.4), len * (0.42 + R() * 0.16), th * 0.4, lv + 1);
      }
    }
    if (lv < 5 && len > 4) {
      const k = lv === 0 ? 3 : 2;
      for (let j = 0; j < k; j++) {
        const s = k === 3 ? j - 1 : j ? 1 : -1;
        seg(
          x,
          y,
          a * 0.8 + s * (0.42 + R() * 0.34) + (k === 3 && s === 0 ? (R() - 0.5) * 0.2 : 0),
          len * (0.6 + R() * 0.16),
          th * 0.62,
          lv + 1,
        );
      }
    }
  };
  seg(x, b - 1, (R() - 0.5) * 0.08, h * 0.33, Math.max(2, o.w || h / 15), 0);
}
const snowOn = (c: Sprite) => {
  const w = c.width,
    h = c.height,
    s = context(c).getImageData(0, 0, w, h).data;
  return makeSprite(w, h, (p, g) => {
    g.drawImage(c, 0, 0);
    for (let y = 1; y < h; y++)
      for (let x = 0; x < w; x++)
        if (s[(y * w + x) * 4 + 3] && !s[((y - 1) * w + x) * 4 + 3] && noise2(x, y) > 0.42)
          p(x, y - 1, 1, 1, y % 3 ? '#f6faff' : '#d6e4f4');
  });
};
export type { TreeLook };
export const bareTree = (w: number, h: number, sd: number, o: TreeLook = {}) =>
  snowOn(
    makeSprite(w, h, (p) => {
      limbs(p, w / 2, h, h * (o.k || 1), sd, o);
      p((w >> 1) - 7, h - 2, 14, 2, '#f6faff');
      p((w >> 1) - 4, h - 3, 8, 1, '#f6faff');
    }),
  );
export const bareBush = (w: number, h: number, sd: number) =>
  snowOn(
    makeSprite(w, h, (p) => {
      const R = seededRandom(sd + 3);
      for (let i = 0; i < Math.round(w / 3); i++) {
        let x = w * 0.25 + R() * w * 0.5,
          y = h - 2;
        const a = ((x - w / 2) / w) * 2.2 + (R() - 0.5) * 0.5,
          n = h * (0.55 + R() * 0.4);
        for (let t = 0; t < n; t++) {
          p(Math.round(x), Math.round(y), 1, 1, t < n * 0.5 ? '#4c3a2e' : '#7a6658');
          if (t === Math.round(n * 0.5)) {
            const s = R() < 0.5 ? 1 : -1;
            for (let q = 1; q < n * 0.35; q++) p(Math.round(x + s * q), Math.round(y - q), 1, 1, '#7a6658');
          }
          x += Math.sin(a);
          y -= Math.cos(a);
        }
      }
      for (let y = 0; y < 4; y++) {
        const q = Math.round(w * (0.5 - 0.07 * (3 - y)));
        p((w >> 1) - q, h - 4 + y, q * 2, 1, y ? '#f6faff' : '#d6e4f4');
      }
    }),
  );
