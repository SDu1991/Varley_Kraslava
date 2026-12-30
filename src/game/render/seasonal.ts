import { AUGU2, farAugu, midAugu, mkAugu2 } from '@/game/backgrounds/augustovka';
import { FOUNTAIN_FRAMES } from '@/game/backgrounds/fountain';
import { BACKGROUNDS, OUTDOOR_THEMES } from '@/game/backgrounds/index';
import { GRASS, ROOFS, mkRoofs } from '@/game/backgrounds/palace';
import { PARK2, midPark } from '@/game/backgrounds/park';
import { BRICK_HOUSE, PHARMACY, PHARMACY_WINTER } from '@/game/backgrounds/pharmacy';
import { DAUGAVA_PHOTO } from '@/game/backgrounds/river';
import { PINE_COLORS, bareTrees, pineColors, setBareTrees, setPineColors } from '@/game/backgrounds/seasonMode';
import { CATHOLIC_CHURCH, ORTHODOX_CHURCH, farStreet, midStreet } from '@/game/backgrounds/street';
import { HEDGE_TILES, townBackground, townBg } from '@/game/backgrounds/town';
import { bareBush, bareTree, limbs, type TreeLook } from '@/game/backgrounds/trees';
import { rawDraw, setDrawImage } from '@/game/core/canvas';
import { clamp, noise2 } from '@/game/core/math';
import { context, makeSprite } from '@/game/core/pixels';
import { season } from '@/game/engine/season';
import { DECO } from '@/game/sprites/deco';
import { hazy } from '@/game/sprites/town';
import { tiles } from '@/game/world/tiles';
import type { Picture, SeasonIndex, Theme } from '@/game/types';

/** Что за картинка: от этого зависит, как её перекрасит сезон. */
type SeasonKind = 'sky' | 'bg' | 'photo' | 'water' | 'fir' | 'veg' | 'plant' | 'cap' | 'top' | 'slip' | 'lawn' | 'apt';
type Color = number[];
type Polygon = [number, number][];

export const seasonCache = [0, 1, 2, 3].map(() => new Map<Picture, Picture>());
let seasonKinds: Map<Picture, SeasonKind> | null = null;
export const INDOOR = new Set<Theme>(['stair', 'boss', 'hall']);
/* что именно красить: листву, крыши, небо, землю */
function listSeasonKinds() {
  const m = new Map<Picture, SeasonKind>(),
    put = (im: Picture, k: SeasonKind) => {
      m.set(im, k);
    };
  for (const k of OUTDOOR_THEMES) {
    put(BACKGROUNDS[k].sky, 'sky');
    put(BACKGROUNDS[k].far, 'bg');
    put(BACKGROUNDS[k].mid, 'bg');
  }
  const veg = /^(reed|flowers|grass\d)$/,
    plant = /^(tree|oak|bush\d|ttree\d|linden|twt\d|twb\d|twf\d|ztwt\d)$/,
    fir = /^z?twf\d$/,
    skip = /^(puddle|boat|fisher|kdoor)$/;
  for (const k in DECO)
    if (!skip.test(k)) put(DECO[k], fir.test(k) ? 'fir' : veg.test(k) ? 'veg' : plant.test(k) ? 'plant' : 'cap');
  for (const k of Object.keys(tiles) as Theme[])
    if (!INDOOR.has(k)) {
      const T = tiles[k];
      put(T.top, 'top');
      put(T.plank, 'cap');
      put(T.slip, 'slip');
      for (const w of T.water) put(w, 'water');
      for (const f of T.fills || []) put(f, 'lawn');
      if (T.fill2) put(T.fill2, 'lawn');
    }
  for (const h of HEDGE_TILES) put(h, 'fir');
  put(GRASS, 'veg');
  put(PHARMACY, 'apt');
  put(CATHOLIC_CHURCH, 'cap');
  for (const f of FOUNTAIN_FRAMES) put(f, 'cap');
  put(BRICK_HOUSE, 'bg');
  put(ORTHODOX_CHURCH, 'cap');
  put(DAUGAVA_PHOTO, 'photo');
  return m;
}
export const hash2 = (a: number, b: number) => {
  let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
function hsvToRgb(h: number, s: number, v: number) {
  h = (((h % 360) + 360) % 360) / 60;
  const i = Math.floor(h),
    f = h - i,
    p = v * (1 - s),
    q = v * (1 - s * f),
    t = v * (1 - s * (1 - f));
  const c = [
    [v, t, p],
    [q, v, p],
    [p, v, t],
    [p, q, v],
    [t, p, v],
    [v, p, q],
  ][i % 6];
  return c.map((x) => Math.round(clamp(x, 0, 1) * 255));
}
const mixColor = (a: Color, b: Color, t: number): Color => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
function seasonPixel(
  r: number,
  g: number,
  b: number,
  k: SeasonKind,
  se: SeasonIndex,
  x: number,
  y: number,
): Color | null {
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    d = mx - mn,
    v = mx / 255,
    s = mx ? d / mx : 0;
  let h = 0;
  if (d)
    h = mx === r ? (((g - b) / d) * 60 + 360) % 360 : mx === g ? ((b - r) / d) * 60 + 120 : ((r - g) / d) * 60 + 240;
  if (k === 'sky')
    return se === 0
      ? mixColor([r, g, b], [244, 190, 214], 0.13)
      : se === 2
        ? mixColor([r, g, b], [196, 120, 60], 0.17)
        : mixColor([r, g, b], [150, 176, 212], 0.38);
  if (k === 'photo') {
    const l = r * 0.3 + g * 0.55 + b * 0.15;
    if (se === 3) return mixColor([r, g, b], [l * 0.86 + 34, l * 0.92 + 44, l + 62], 0.62);
    const wood = l < 88 && y < 112;
    if (se === 2) {
      const n = hash2((x + hash2(x >> 1, y >> 1) * 5) >> 2, y >> 2);
      return wood
        ? mixColor(
            [r, g, b],
            n < 0.35
              ? [l * 2 + 46, l * 1.25 + 22, l * 0.3]
              : n < 0.75
                ? [l * 2 + 38, l * 0.8 + 10, l * 0.3]
                : [l * 1.2 + 10, l * 0.9 + 10, l * 0.4],
            0.72,
          )
        : [r, g, b];
    }
    return wood
      ? mixColor([r, g, b], [l * 0.9 + 8, l * 1.45 + 22, l * 0.6 + 6], 0.62)
      : mixColor([r, g, b], [244, 190, 214], 0.1);
  }
  if (k === 'water') {
    if (se !== 3) return null;
    const l = r * 0.3 + g * 0.55 + b * 0.15;
    return [l * 0.55 + 8, l * 0.8 + 22, l + 46];
  }
  const green = h >= 62 && h <= 172 && s > 0.16 && g >= r;
  if (!green) {
    if (se === 3 && k === 'bg' && h >= 192 && h <= 226 && s > 0.34)
      return mixColor([96, 128, 166], [236, 246, 255], clamp(v * 1.25 - 0.2, 0, 1));
    return null;
  }
  if (k === 'fir') return null;
  const ground = k === 'top' || k === 'lawn';
  if (se === 3) return mixColor([62, 80, 108], [250, 253, 255], clamp(v * 1.95 - 0.2, 0, 1));
  if (se === 2) {
    const j = hash2(x >> 1, y >> 1) * 6,
      n = hash2(Math.floor((x + j) / 6) + Math.floor(y / 9) * 3, Math.floor((y + j * 0.8) / 5)),
      q = ground ? 46 + n * 16 : n < 0.14 ? 72 : n < 0.42 ? 46 : n < 0.72 ? 30 : n < 0.9 ? 18 : 6;
    return hsvToRgb(q, clamp(s * 1.1 + 0.14, 0, 0.92), clamp(v * (ground ? 1.05 : 1.32) + 0.05, 0, 0.97));
  }
  const tree = k !== 'veg' && hash2(Math.floor(x / 38), 7) > (k === 'plant' ? -1 : 0.55),
    n = hash2(x >> 1, y >> 1);
  if (!ground && v > 0.32 && n > (tree ? 0.74 : 0.95)) return n > 0.9 ? [255, 240, 246] : [248, 184, 208];
  if (ground && n > 0.965)
    return [
      [255, 240, 120],
      [255, 244, 250],
      [248, 170, 205],
    ][(x + y) % 3];
  return hsvToRgb(h * 0.6 + 88 * 0.4, clamp(s * 0.92, 0, 1), clamp(v * 1.18 + 0.04, 0, 1));
}
export const decoForSeason = (k: string) => (bareTrees ? getSeasonal(DECO[k], 3) : DECO[k]);
/* лиственным деревьям и кустам зимой своя картинка, без листьев */
let bareMap: Map<Picture, () => Picture> | null = null;
function bareSprites() {
  const m = new Map<Picture, () => Picture>(),
    T = (k: string, o: TreeLook) => {
      const im = DECO[k];
      if (im) m.set(im, () => bareTree(im.width, im.height, k.length * 31 + im.height, o));
    };
  T('tree', { trunk: '#ece8e0', w: 4 });
  T('oak', { w: 7 });
  T('linden', { w: 4 });
  T('ttree1', { w: 8 });
  T('ttree2', { w: 8 });
  T('ttree3', { w: 7, k: 0.9 });
  T('ttree4', { w: 13, k: 0.95 });
  for (const k of ['twt0', 'twt1', 'twt2']) T(k, { w: 5 });
  for (const k of ['twt0', 'twt1', 'twt2'])
    if (DECO['z' + k]) m.set(DECO['z' + k], () => hazy(getSeasonal(DECO[k], 3), 0.42));
  m.set(PHARMACY, () => paintSeasonal(PHARMACY_WINTER, 'cap', 3));
  for (const k of ['bush1', 'bush2', 'twb0', 'twb1', 'twb2']) {
    const im = DECO[k];
    m.set(im, () => bareBush(im.width, im.height, im.width));
  }
  return m;
}
/* фоны с деревьями рисуем заново: зимой без листьев, осенью с зелёными соснами */
function rebuildBackground(im: Picture, se: SeasonIndex) {
  if (se !== 2 && se !== 3) return null;
  const B = BACKGROUNDS,
    t = townBackground;
  const f =
    im === B.augu.mid
      ? midAugu
      : im === B.augu.far
        ? farAugu
        : se === 2
          ? null
          : im === B.park.mid
            ? () => midPark()
            : im === PARK2
              ? () => midPark(true)
              : im === B.street.far
                ? farStreet
                : im === B.street.mid
                  ? midStreet
                  : im === AUGU2
                    ? mkAugu2
                    : im === ROOFS
                      ? mkRoofs
                      : im === DAUGAVA_PHOTO
                        ? riverWinter
                        : t && im === t.far
                          ? () => townWinter().far
                          : t && im === t.mid
                            ? () => townWinter().mid
                            : null;
  if (!f) return null;
  const o = pineColors;
  setBareTrees(se === 3);
  setPineColors(PINE_COLORS[se]);
  try {
    return f();
  } finally {
    setBareTrees(false);
    setPineColors(o);
  }
}
/* Даугава зимой: вместо летних деревьев на берегу голые, на берегах снег */
function riverWinter() {
  const w = DAUGAVA_PHOTO.naturalWidth,
    h = DAUGAVA_PHOTO.naturalHeight;
  return makeSprite(w, h, (p, g) => {
    g.imageSmoothingEnabled = false;
    g.drawImage(DAUGAVA_PHOTO, 0, 0);
    const poly = (q: Polygon, fn: () => void) => {
      g.save();
      g.beginPath();
      q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.clip();
      fn();
      g.restore();
    };
    poly(
      [
        [0, 0],
        [149, 0],
        [149, 93],
        [118, 91],
        [80, 85],
        [40, 80],
        [0, 77],
      ],
      () => {
        g.save();
        g.translate(149, 0);
        g.scale(-1, 1);
        g.drawImage(DAUGAVA_PHOTO, 150, 0, 78, 94, 0, 0, 149, 94);
        g.restore();
      },
    );
    const d = g.getImageData(0, 0, w, h).data,
      L = (x: number, y: number) => {
        const i = (y * w + x) * 4;
        return d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15;
      };
    for (let x = 172; x < w; x++) {
      let y = 5;
      while (y < 104 && L(x, y) > 96) y++;
      if (y > 102) continue;
      p(x, y, 1, noise2(x, 1) > 0.4 ? 2 : 1, '#f0f5ff');
      for (let k = y + 3; k < 100; k++) if (noise2(x >> 1, k) > 0.84) p(x, k, 1, 1, '#c4d2e6');
    }
    const snow = (q: Polygon, al: number, n: number, x0: number, y0: number, ww: number, hh: number) =>
      poly(q, () => {
        g.globalAlpha = al;
        p(0, 0, w, h, '#eef4fc');
        g.globalAlpha = 1;
        for (let i = 0; i < n; i++) {
          const x = (x0 + noise2(i, 3) * ww) | 0,
            y = (y0 + noise2(i, 9) * hh) | 0;
          p(x, y, 2 + ((noise2(i, 5) * 4) | 0), 1, i % 3 ? '#f6faff' : '#cddaeb');
        }
      });
    snow(
      [
        [0, 77],
        [40, 80],
        [80, 85],
        [118, 91],
        [146, 93],
        [150, 100],
        [98, 110],
        [128, 122],
        [196, 141],
        [168, 180],
        [0, 180],
      ],
      0.4,
      620,
      0,
      77,
      196,
      103,
    );
    snow(
      [
        [356, 101],
        [440, 86],
        [567, 80],
        [567, 107],
        [400, 104],
      ],
      0.32,
      170,
      356,
      82,
      211,
      25,
    );
    const o = { c: '#3a2e34', c2: '#5a4c54' };
    limbs(p, 14, 88, 86, 5, { ...o, w: 6 });
    limbs(p, 44, 90, 72, 17, { ...o, w: 5 });
    limbs(p, 68, 90, 48, 29, { ...o, w: 4 });
    limbs(p, 122, 95, 40, 41, { ...o, w: 3 });
    limbs(p, 137, 95, 26, 53, { ...o, w: 2 });
  });
}
let townW: ReturnType<typeof townBg> | null = null;
const townWinter = () => (townW ??= townBg());
/** Холсты для работы с пикселями: рисуем картинку и читаем её цвета. */
const scratch = context(document.createElement('canvas'), { willReadFrequently: true });
function pixelsOf(im: Picture, w: number, h: number) {
  scratch.canvas.width = w;
  scratch.canvas.height = h;
  scratch.drawImage(im, 0, 0);
  return scratch.getImageData(0, 0, w, h);
}
const widthOf = (im: Picture) => ('naturalWidth' in im ? im.naturalWidth : im.width);
const heightOf = (im: Picture) => ('naturalHeight' in im ? im.naturalHeight : im.height);
function paintSeasonal(im: Picture, k: SeasonKind, se: SeasonIndex) {
  const w = widthOf(im),
    h = heightOf(im);
  const D = pixelsOf(im, w, h),
    a = D.data;
  if (k === 'apt') {
    const b = pixelsOf(PHARMACY_WINTER, w, h).data;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (!a[i + 3] || Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) < 9)
          continue;
        const c = seasonPixel(a[i], a[i + 1], a[i + 2], 'plant', se, x, y);
        if (c) {
          a[i] = c[0];
          a[i + 1] = c[1];
          a[i + 2] = c[2];
        }
      }
  } else if (k === 'slip') {
    if (se === 3)
      for (let x = 0; x < w; x++)
        for (let y = 0; y < 6; y++) {
          const i = (y * w + x) * 4,
            q =
              y === 0
                ? [222, 250, 255]
                : (x + y * 2) % 9 === 0
                  ? [255, 255, 255]
                  : y === 5
                    ? [52, 120, 170]
                    : [104, 200, 236];
          a[i] = q[0];
          a[i + 1] = q[1];
          a[i + 2] = q[2];
        }
  } else if (k !== 'cap')
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        if (!a[i + 3]) continue;
        const c = seasonPixel(a[i], a[i + 1], a[i + 2], k, se, x, y);
        if (c) {
          a[i] = c[0];
          a[i + 1] = c[1];
          a[i + 2] = c[2];
        }
      }
  const set = (x: number, y: number, c: Color) => {
    const i = (y * w + x) * 4;
    a[i] = c[0];
    a[i + 1] = c[1];
    a[i + 2] = c[2];
    a[i + 3] = 255;
  };
  if (se === 3 && k !== 'sky' && k !== 'photo' && k !== 'lawn' && k !== 'slip' && k !== 'water') {
    const A = [250, 253, 255],
      B = [198, 218, 240];
    if (k === 'top')
      for (let x = 0; x < w; x++) {
        const n = 3 + Math.floor(hash2(x >> 1, 5) * 3);
        for (let y = 0; y < n; y++) set(x, y, y < n - 1 ? A : B);
      }
    else
      for (let x = 0; x < w; x++) {
        let run = 9;
        for (let y = 0; y < h - 3; y++) {
          const i = (y * w + x) * 4;
          if (a[i + 3] < 128) {
            run++;
            continue;
          }
          if (run >= 3 && (k !== 'bg' || y + 4 >= h || a[((y + 4) * w + x) * 4 + 3] > 128)) {
            let q = y;
            if (a[i] + a[i + 1] + a[i + 2] < 130) q++;
            const n = k === 'bg' ? 2 : 3;
            for (let j = 0; j < n && q + j < h - 2; j++) {
              if (a[((q + j) * w + x) * 4 + 3] < 128) break;
              set(x, q + j, j < n - 1 ? A : B);
            }
          }
          run = 0;
        }
      }
  }
  if (se === 2 && k === 'top')
    for (let i = 0; i < 4; i++) {
      const x = Math.floor(hash2(i, 31) * (w - 2)),
        y = Math.floor(hash2(i, 17) * 3);
      set(
        x,
        y,
        [
          [232, 120, 40],
          [244, 190, 70],
          [200, 60, 40],
        ][i % 3],
      );
      set(
        x + 1,
        y,
        [
          [232, 120, 40],
          [244, 190, 70],
          [200, 60, 40],
        ][i % 3],
      );
    }
  return makeSprite(w, h, (_, g) => g.putImageData(D, 0, 0));
}
/** Картинка в цветах сезона. Лето — как нарисовано, остальное перекрашиваем один раз и запоминаем. */
export function getSeasonal(im: Picture, se: SeasonIndex): Picture {
  if (se === 1 || (im === PHARMACY && !PHARMACY_WINTER.naturalWidth)) return im;
  const ready = seasonCache[se].get(im);
  if (ready) return ready;
  const w = widthOf(im);
  if (!w) return im;
  seasonKinds ??= listSeasonKinds();
  const known = seasonKinds.get(im);
  if (!known && w < 128) return im;
  const k = known ?? 'bg';
  if (se === 3) bareMap ??= bareSprites();
  const bare = se === 3 ? bareMap?.get(im) : undefined;
  const source = ((k === 'bg' || k === 'photo') && rebuildBackground(im, se)) || im;
  const painted = bare ? bare() : paintSeasonal(source, k, se);
  seasonCache[se].set(im, painted);
  return painted;
}
/** Рисует то, что внутри, в цветах сезона. */
export function seasonal(fn: () => void) {
  setDrawImage((im, ...at) => rawDraw(getSeasonal(im as Picture, season), ...at));
  try {
    fn();
  } finally {
    setDrawImage(rawDraw);
  }
}
