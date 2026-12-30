import { bareTrees } from '@/game/backgrounds/seasonMode';
import { bareBg } from '@/game/backgrounds/trees';
import { seededRandom } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { flipSprite, makeSprite, mirroredSprite, outlineSprite } from '@/game/core/pixels';
import type { Brush, Flag, Picture, Sprite } from '@/game/types';

/* ---------- городок для Петровича: дома, липы, река ---------- */
export const GRASS_RAMP = ['#1c4420', '#2c6424', '#478a2a', '#74b034', '#a4d048'];
export function leafy(p: Brush, cx: number, cy: number, rx: number, ry: number, R: () => number, cols = GRASS_RAMP) {
  if (bareTrees) {
    bareBg(p, cx, cy + ry, ry * 2.5);
    return;
  }
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(1 - (y / ry) ** 2));
    p(cx - w, cy + y, w * 2, 1, cols[1]);
  }
  const n = Math.round((rx * ry) / 3.2);
  for (let i = 0; i < n; i++) {
    const a = R() * 6.283,
      q = Math.sqrt(R()) * 0.97,
      x = Math.cos(a) * q,
      y = Math.sin(a) * q,
      s = -x * 0.55 - y * 0.85 + (R() - 0.5) * 0.9;
    const c = s > 0.62 ? 4 : s > 0.2 ? 3 : s > -0.25 ? 2 : s > -0.6 ? 1 : 0;
    const X = Math.round(cx + x * rx),
      Y = Math.round(cy + y * ry);
    p(X - 1, Y, 3, 2, cols[c]);
    p(X, Y - 1, 2, 1, cols[c]);
    if (c > 1) p(X - 1, Y + 2, 3, 1, cols[Math.max(0, c - 2)]);
  }
}
const townTree = (w: number, h: number, sd: number) =>
  outlineSprite(
    makeSprite(w, h, (p) => {
      const R = seededRandom(sd),
        c = w >> 1;
      p(c - 2, h - 22, 5, 22, '#5a3e24');
      p(c - 2, h - 22, 1, 22, '#7a5a38');
      p(c - 6, h - 24, 4, 2, '#5a3e24');
      const ry = (h - 14) >> 1;
      leafy(p, c, ry + 1, c - 6, ry - 1, R);
      leafy(p, c - Math.round(w * 0.24), Math.round(h * 0.46), Math.round(w * 0.22), Math.round(h * 0.18), R);
      leafy(p, c + Math.round(w * 0.24), Math.round(h * 0.5), Math.round(w * 0.21), Math.round(h * 0.17), R);
    }),
  );
const townFir = (w: number, h: number, sd: number) =>
  outlineSprite(
    makeSprite(w, h, (p) => {
      const R = seededRandom(sd),
        c = w >> 1,
        G = ['#143a22', '#1e5228', '#2f7030', '#4c9238', '#6cb044'];
      p(c - 1, h - 6, 3, 6, '#4a3420');
      for (let y = 1; y < h - 4; y++) {
        const k = (y % 9) / 9,
          hw = Math.max(1, Math.round((y / h) * (c - 1) * (0.62 + 0.38 * k)));
        p(c - hw, y, hw * 2, 1, G[1]);
        for (let x = -hw; x < hw; x += 2)
          if (R() < 0.6) p(c + x, y, 2, 1, G[x < -hw * 0.2 ? (R() < 0.5 ? 3 : 4) : x < hw * 0.4 ? 2 : 0]);
      }
    }),
  );
const townBush = (w: number, h: number, sd: number, fl?: string) =>
  outlineSprite(
    makeSprite(w, h, (p) => {
      const R = seededRandom(sd);
      leafy(p, w >> 1, (h >> 1) + 1, (w >> 1) - 1, (h >> 1) - 1, R);
      p(3, h - 3, w - 6, 3, GRASS_RAMP[0]);
      if (fl)
        for (let i = 0; i < (w * h) / 22; i++) {
          const x = (3 + R() * (w - 7)) | 0,
            y = (2 + R() * (h - 6)) | 0;
          p(x, y, 2, 2, '#f4f4ea');
          p(x + 1, y + 1, 1, 1, fl);
        }
    }),
  );
/* дом: фасад, боковой фронтон и черепица в косой проекции */
interface HouseLook {
  /** ширина фасада, глубина, высота стен и крыши */
  w: number;
  d: number;
  h: number;
  rf: number;
  /** черепица: светлая, средняя, тёмная */
  rc: string[];
  /** фасад и боковая стена */
  c: string;
  cs: string;
  n: number;
  door?: number;
  ch?: number[];
  /** отделка: доски, кирпич, вертикальная вагонка */
  m?: 'wood' | 'brick' | 'vert';
  fl?: number;
  flat?: Flag;
  trim?: string;
  dk?: string;
  dc?: string;
  balc?: Flag;
  wh?: number;
}
function townHouse(o: HouseLook) {
  const { w, d, h, rf, rc, c, cs } = o,
    flat = o.flat,
    top = flat ? 6 : rf,
    W2 = w + d + 6,
    H2 = top + h + 8,
    dk = o.dk || '#00000030';
  return outlineSprite(
    makeSprite(W2, H2, (p, g) => {
      const X = 2,
        Y = top + 6,
        B = Y + h;
      p(X, Y, w, h, c);
      p(X + w, Y, d, h, cs);
      if (!flat)
        for (let i = 0; i < rf; i++) {
          const k = i / rf,
            l = Math.round(X + w + (d / 2) * k),
            r = Math.round(X + w + d - (d / 2) * k);
          p(l, Y - i, Math.max(1, r - l), 1, cs);
        }
      const tex = (x: number, y: number, ww: number, hh: number) => {
        if (o.m === 'wood') for (let i = 2; i < hh; i += 3) p(x, y + i, ww, 1, dk);
        if (o.m === 'brick')
          for (let i = 0; i < hh; i += 3) {
            p(x, y + i, ww, 1, dk);
            for (let j = (i % 2) * 3; j < ww; j += 6) p(x + j, y + i + 1, 1, 2, dk);
          }
        if (o.m === 'vert') for (let i = 3; i < ww; i += 4) p(x + i, y, 1, hh, dk);
      };
      g.save();
      g.beginPath();
      g.rect(X, Y, w, h);
      if (!flat) {
        g.moveTo(X + w, B);
        g.lineTo(X + w, Y);
        g.lineTo(X + w + d / 2, Y - rf);
        g.lineTo(X + w + d, Y);
        g.lineTo(X + w + d, B);
      } else g.rect(X + w, Y, d, h);
      g.clip();
      tex(X, Y, w, h);
      tex(X + w, Y - rf, d, h + rf);
      g.restore();
      p(X, Y, w, 2, '#00000038');
      p(X + w, Y, 1, h, '#00000040');
      p(X, Y, 1, h, '#ffffff50');
      p(X, B - 4, w, 4, '#7a7470');
      p(X + w, B - 4, d, 4, '#5e5854');
      p(X, B - 4, w + d, 1, '#9a948c');
      if (o.trim) {
        p(X, Y + 2, w, 2, o.trim);
        if ((o.fl ?? 1) > 1) p(X, Y + (h >> 1) - 1, w, 2, o.trim);
        p(X, Y, 2, h - 4, o.trim);
        p(X + w - 2, Y, 2, h - 4, o.trim);
      }
      const win = (x: number, y: number, ww = 7, hh = 10) => {
        p(x - 1, y - 1, ww + 2, hh + 3, '#f4f0e4');
        p(x, y, ww, hh, '#2c3a4c');
        p(x, y, ww, 2, '#4a5e78');
        p(x + (ww >> 1), y, 1, hh, '#f4f0e4');
        p(x, y + 3, ww, 1, '#f4f0e4');
        p(x + 1, y + 5, 1, 2, '#8aa8c0');
      };
      const fl = o.fl || 1,
        fh = (h - 4) / fl,
        n = o.n,
        st = w / n,
        wh = o.wh || 10;
      for (let f = 0; f < fl; f++)
        for (let i = 0; i < n; i++) {
          const x = Math.round(X + st * (i + 0.5) - 3.5),
            y = Math.round(Y + fh * f + (fh - wh) / 2 + 1);
          if (f === fl - 1 && i === o.door) {
            p(x - 2, B - 19, 11, 16, '#e8e0d0');
            p(x - 1, B - 18, 9, 15, o.dc || '#5a3a22');
            p(x, B - 17, 7, 4, '#2c3a4c');
            p(x + 5, B - 10, 1, 1, PAL.y);
            p(x - 3, B - 4, 13, 2, '#a8a29a');
            p(x - 4, B - 2, 15, 2, '#8a847c');
            if (fl > 1) p(x - 3, B - 21, 13, 2, '#4a4a52');
          } else win(x, y, 7, wh);
        }
      if (d > 16)
        for (let f = 0; f < fl; f++)
          win(Math.round(X + w + d / 2 - 3), Math.round(Y + fh * f + (fh - wh) / 2 + 1), 6, wh);
      if (o.balc) {
        const x = X + Math.round(st * ((o.door ?? 0) + 0.5) - 8);
        p(x, Y + Math.round(fh) - 5, 17, 2, '#3a3a42');
        for (let i = 0; i < 17; i += 2) p(x + i, Y + Math.round(fh) - 11, 1, 6, '#3a3a42');
        p(x, Y + Math.round(fh) - 12, 17, 1, '#3a3a42');
      }
      if (flat) {
        p(X - 1, Y - 5, w + d + 2, 5, '#e8dcc0');
        p(X - 1, Y - 5, w + d + 2, 1, '#fff8e4');
        p(X - 1, Y - 1, w + d + 2, 1, '#a89a7c');
        p(X + w, Y - 4, d + 1, 3, '#c8b894');
      } else {
        if (d > 16) win(Math.round(X + w + d / 2 - 2), Y - Math.round(rf * 0.42), 5, 6);
        for (let i = 0; i <= rf + 1; i++) {
          const k = i / rf,
            sh = Math.round((d / 2) * k),
            y = Y + 1 - i;
          p(X - 2 + sh, y, w + 3, 1, rc[1]);
          if (i % 4 === 0) p(X - 2 + sh, y, w + 3, 1, rc[2]);
          else
            for (let x = (Math.floor(i / 4) % 2) * 4; x < w + 2; x += 8) {
              p(X - 2 + sh + x, y, 1, 1, rc[2]);
              if (i % 4 === 3) p(X - 1 + sh + x, y, 5, 1, rc[0]);
            }
        }
        for (let i = 0; i <= rf + 1; i++) {
          const sh = Math.round(((d / 2) * i) / rf);
          p(X + w + d - sh - 1, Y + 1 - i, 3, 1, rc[2]);
          p(X + w + sh - 1, Y + 1 - i, 2, 1, rc[0]);
        }
        p(X - 2 + (d >> 1), Y - rf, w + 4, 1, rc[0]);
        for (const q of o.ch || []) {
          const x = X + (d >> 1) + Math.round(w * q);
          p(x, Y - rf - 5, 7, 10, '#a85a42');
          p(x + 5, Y - rf - 5, 2, 10, '#7a3a2c');
          p(x - 1, Y - rf - 6, 9, 2, '#d0a890');
          p(x, Y - rf - 2, 7, 1, '#7a3a2c');
        }
      }
    }),
  );
}
const RG = ['#6a6a78', '#4c4c5a', '#34343f'];
const RR = ['#d8704a', '#b84a30', '#843020'];
const RB = ['#8a7668', '#6a584e', '#4a3c36'];
const RD = ['#d05048', '#a82c30', '#701c22'];
const TOWN_HOUSES: HouseLook[] = [
  { w: 74, d: 30, h: 30, rf: 20, rc: RB, c: '#e4d2ac', cs: '#c8b48c', n: 5, door: 2, ch: [0.62] },
  {
    w: 46,
    d: 30,
    h: 32,
    rf: 24,
    rc: RB,
    c: '#a8282c',
    cs: '#84202a',
    n: 3,
    door: 1,
    ch: [0.5],
    m: 'wood',
    dc: '#3a2418',
  },
  {
    w: 82,
    d: 30,
    h: 52,
    rf: 20,
    rc: RR,
    c: '#ecd49c',
    cs: '#d0b47c',
    n: 5,
    fl: 2,
    door: 3,
    ch: [0.3, 0.7],
    trim: '#f8ecc8',
  },
  {
    w: 70,
    d: 30,
    h: 32,
    rf: 23,
    rc: RG,
    c: '#8cae5c',
    cs: '#74944a',
    n: 4,
    door: 1,
    ch: [0.6],
    m: 'wood',
    dc: '#e8e0d0',
  },
  {
    w: 64,
    d: 26,
    h: 58,
    rf: 0,
    flat: 1,
    rc: RG,
    c: '#ecdcae',
    cs: '#ccb888',
    n: 4,
    fl: 2,
    door: 1,
    wh: 15,
    trim: '#f8f0d0',
  },
  {
    w: 64,
    d: 34,
    h: 50,
    rf: 21,
    rc: RG,
    c: '#b05438',
    cs: '#8e402c',
    n: 4,
    fl: 2,
    door: 1,
    ch: [0.25, 0.7],
    m: 'brick',
  },
  { w: 68, d: 32, h: 32, rf: 23, rc: RG, c: '#c07a34', cs: '#a06428', n: 4, door: 2, ch: [0.5], m: 'wood' },
  { w: 60, d: 30, h: 32, rf: 23, rc: RR, c: '#e8b044', cs: '#cc9434', n: 4, door: 3, ch: [0.55], m: 'wood' },
  { w: 78, d: 30, h: 54, rf: 20, rc: RG, c: '#e8e4e0', cs: '#c8c2c0', n: 5, fl: 2, door: 2, balc: 1, ch: [0.8] },
  { w: 62, d: 32, h: 33, rf: 24, rc: RD, c: '#ecd0b0', cs: '#d0b090', n: 4, door: 0, ch: [0.3, 0.65] },
  { w: 66, d: 30, h: 31, rf: 22, rc: RB, c: '#7eb09a', cs: '#649480', n: 4, door: 2, ch: [0.4], m: 'wood' },
];
/** Дома, деревья и заборы старого города. */
export const TOWN_DECO: Record<string, Sprite> = {};
TOWN_HOUSES.forEach((o, i) => (TOWN_DECO['twh' + i] = townHouse(o)));
TOWN_DECO.twshed = townHouse({
  w: 30,
  d: 18,
  h: 20,
  rf: 11,
  rc: RB,
  c: '#8a4e2a',
  cs: '#6e3c20',
  n: 2,
  door: 0,
  wh: 6,
  m: 'vert',
});
TOWN_DECO.twt0 = townTree(56, 74, 3);
TOWN_DECO.twt1 = townTree(46, 62, 11);
TOWN_DECO.twt2 = townTree(64, 84, 23);
TOWN_DECO.twf0 = townFir(30, 66, 5);
TOWN_DECO.twf1 = townFir(24, 50, 9);
TOWN_DECO.twb0 = townBush(26, 16, 4);
TOWN_DECO.twb1 = townBush(30, 20, 8, '#f0d060');
TOWN_DECO.twb2 = townBush(20, 14, 15, '#f0a0b8');
TOWN_DECO.twfen = outlineSprite(
  makeSprite(48, 15, (p) => {
    for (let i = 0; i < 8; i++) {
      p(i * 6, 2, 4, 13, '#9a5c30');
      p(i * 6, 2, 1, 13, '#c0804a');
      p(i * 6 + 1, 1, 2, 1, '#9a5c30');
    }
    p(0, 5, 48, 2, '#7a4422');
    p(0, 11, 48, 2, '#7a4422');
  }),
);
TOWN_DECO.twlamp = outlineSprite(
  makeSprite(18, 70, (p) => {
    p(3, 4, 2, 66, '#3c4048');
    p(3, 4, 1, 66, '#6a7078');
    p(1, 62, 6, 8, '#3c4048');
    p(4, 2, 9, 2, '#3c4048');
    p(11, 3, 6, 3, '#d8dce0');
    p(12, 6, 4, 1, '#fff4c0');
  }),
);
export const CAR = ['#2c5a9c', '#c42c30', '#d0d4d8', '#2c2c34', '#2a7468'].map((c) =>
  mirroredSprite(30, 14, (p) => {
    p(6, 0, 15, 5, c);
    p(8, 1, 5, 4, '#a8c4d8');
    p(14, 1, 6, 4, '#a8c4d8');
    p(0, 5, 30, 6, c);
    p(0, 5, 30, 1, '#ffffff50');
    p(0, 9, 30, 2, '#00000040');
    p(28, 6, 2, 2, '#fff0a0');
    p(0, 6, 2, 2, '#e84040');
    p(4, 9, 6, 5, '#16161c');
    p(20, 9, 6, 5, '#16161c');
    p(6, 11, 2, 2, '#9a9aa4');
    p(22, 11, 2, 2, '#9a9aa4');
  }),
);
/* дальний план: те же дома, но в светлой дымке и без чёрного контура */
export const hazy = (im: Picture, a = 0.5) =>
  makeSprite(im.width, im.height, (p, g) => {
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, im.width, im.height).data;
    for (let y = 0; y < im.height; y++)
      for (let x = 0; x < im.width; x++) {
        const i = (y * im.width + x) * 4;
        if (d[i + 3] && d[i] === 13 && d[i + 1] === 11 && d[i + 2] === 20) p(x, y, 1, 1, '#5c7470');
      }
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = a;
    p(0, 0, im.width, im.height, '#c4dce0');
  });
for (const k of Object.keys(TOWN_DECO)) if (/^tw(h\d+|shed|t\d|f\d)$/.test(k)) TOWN_DECO['z' + k] = hazy(TOWN_DECO[k]);
export const CARZ = CAR.map((c) => {
  const m = hazy(c, 0.45);
  m.f = flipSprite(m);
  return m;
});
