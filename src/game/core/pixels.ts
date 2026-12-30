/* Мастерская спрайтов: почти вся графика игры рисуется прямоугольниками при запуске. */
import type { Painter, Sprite } from '@/game/types';

/** Холст 2D есть в любом браузере, который запустит игру. */
export function context(c: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings) {
  const g = c.getContext('2d', options);
  if (!g) throw new Error('Браузер не умеет рисовать на canvas');
  return g;
}

export function makeSprite(w: number, h: number, f: Painter): Sprite {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = context(c);
  f((x, y, w2, h2, col) => {
    g.fillStyle = col;
    g.fillRect(x, y, w2, h2);
  }, g);
  return c;
}
export function flipSprite(c: Sprite) {
  return makeSprite(c.width, c.height, (_, g) => {
    g.translate(c.width, 0);
    g.scale(-1, 1);
    g.drawImage(c, 0, 0);
  });
}
export const withFlip = (c: Sprite) => {
  c.f = flipSprite(c);
  return c;
};
export function outlineSprite(c: Sprite, col = '#0d0b14') {
  const w = c.width,
    h = c.height,
    s = context(c).getImageData(0, 0, w, h).data;
  return makeSprite(w, h, (p, g) => {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (s[(y * w + x) * 4 + 3]) continue;
        const n = (xx: number, yy: number) => xx >= 0 && yy >= 0 && xx < w && yy < h && s[(yy * w + xx) * 4 + 3];
        if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) p(x, y, 1, 1, col);
      }
    g.drawImage(c, 0, 0);
  });
}
export const mirroredSprite = (w: number, h: number, f: Painter) => withFlip(outlineSprite(makeSprite(w, h, f)));
export function recolor(c: Sprite, map: Record<string, string>) {
  const w = c.width,
    hh = c.height,
    g0 = context(c),
    d = g0.getImageData(0, 0, w, hh),
    a = d.data,
    hex = (s: string) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)],
    M = Object.entries(map).map(([k, v]) => [hex(k), hex(v)]);
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    for (const [f, t] of M)
      if (a[i] === f[0] && a[i + 1] === f[1] && a[i + 2] === f[2]) {
        a[i] = t[0];
        a[i + 1] = t[1];
        a[i + 2] = t[2];
        break;
      }
  }
  return makeSprite(w, hh, (p) => {
    for (let y = 0; y < hh; y++)
      for (let x = 0; x < w;) {
        const i = (y * w + x) * 4;
        if (!a[i + 3]) {
          x++;
          continue;
        }
        let n = 1;
        while (x + n < w) {
          const j = i + n * 4;
          if (a[j] !== a[i] || a[j + 1] !== a[i + 1] || a[j + 2] !== a[i + 2] || a[j + 3] !== a[i + 3]) break;
          n++;
        }
        p(x, y, n, 1, 'rgba(' + a[i] + ',' + a[i + 1] + ',' + a[i + 2] + ',' + a[i + 3] / 255 + ')');
        x += n;
      }
  });
}
export const outlinedSprite = (w: number, h: number, f: Painter) => outlineSprite(makeSprite(w, h, f));
