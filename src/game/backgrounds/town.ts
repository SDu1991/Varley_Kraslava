import { seededRandom } from '@/game/core/math';
import { makeSprite } from '@/game/core/pixels';
import { decoForSeason } from '@/game/render/seasonal';
import { GRASS_RAMP, leafy } from '@/game/sprites/town';

export let townBackground: ReturnType<typeof townBg> | null = null;
/** Улица городка. Рисуется долго, поэтому один раз и только когда нужна. */
export const townScene = () => (townBackground ??= townBg());
export function townBg() {
  const R = seededRandom(77);
  const far = makeSprite(640, 200, (p, g) => {
    p(0, 0, 640, 200, GRASS_RAMP[1]);
    for (let i = 0; i < 150; i++)
      leafy(p, (R() * 640) | 0, ((R() * 20) | 0) - 2, (9 + R() * 6) | 0, (6 + R() * 4) | 0, R, [
        '#173c26',
        '#225030',
        '#336a34',
        '#4a843a',
        '#649c44',
      ]);
    const sh = (x: number) => 20 + Math.round(Math.sin((x / 640) * 6.283) * 3 + Math.sin((x / 640) * 6.283 * 4) * 1.5);
    for (let x = 0; x < 640; x++) {
      const y = sh(x);
      p(x, y, 1, 6, '#d8b070');
      p(x, y, 1, 1, '#f0d090');
      p(x, y + 4, 1, 2, '#b08850');
      p(x, y + 6, 1, 44, '#2f7cc4');
    }
    for (let i = 0; i < 700; i++) {
      const x = (R() * 640) | 0,
        y = 28 + ((R() * 42) | 0);
      p(x, y, 3 + ((R() * 6) | 0), 1, ['#4a9ae0', '#66b2f0', '#2468ac', '#2468ac', '#8accf8'][(R() * 5) | 0]);
    }
    for (let y = 66; y < 200; y += 9)
      for (let i = 0; i < 46; i++)
        leafy(p, (R() * 660 - 10) | 0, y + ((R() * 8) | 0), (10 + R() * 7) | 0, (8 + R() * 5) | 0, R);
    for (let i = 0; i < 9; i++) g.drawImage(decoForSeason('twf1'), i * 71 + ((R() * 30) | 0), 48 + ((R() * 20) | 0));
    p(0, 0, 640, 200, '#a8cce070');
  });
  const mid = makeSprite(960, 130, (p, g) => {
    const B = 104;
    for (let i = 0; i < 70; i++)
      leafy(p, (R() * 960) | 0, 50 + ((R() * 30) | 0), (12 + R() * 8) | 0, (10 + R() * 6) | 0, R);
    p(0, 72, 960, 58, GRASS_RAMP[1]);
    g.imageSmoothingEnabled = false;
    const ord = [3, 1, 8, 7, 5, 0, 9, 2, 6, 10, 4];
    let x = 6;
    for (let i = 0; x < 900; i++) {
      const im = decoForSeason('twh' + ord[i % 11]),
        k = 0.62,
        w = Math.round(im.width * k),
        h = Math.round(im.height * k);
      if (x + w > 955) break;
      g.drawImage(im, x, B - 10 - h, w, h);
      x += w + 3;
      const t = decoForSeason(['twt1', 'twf1', 'twt0'][i % 3]),
        tw = Math.round(t.width * 0.6),
        th = Math.round(t.height * 0.6);
      if (x + tw < 958) g.drawImage(t, x - 6, B - 8 - th, tw, th);
      x += tw - 8;
    }
    p(0, B - 10, 960, 3, '#b49c80');
    p(0, B - 7, 960, 13, '#5e5e68');
    p(0, B - 7, 960, 1, '#8a8a94');
    for (let i = 0; i < 960; i += 16) p(i, B - 1, 8, 1, '#f0f0ea');
    p(0, B + 6, 960, 3, '#b49c80');
    for (let i = 0; i < 960; i += 5) {
      p(i, B + 8, 4, 9, '#8a5230');
      p(i, B + 8, 1, 9, '#aa6c40');
    }
    p(0, B + 11, 960, 1, '#6a3c1e');
    for (let i = 0; i < 90; i++) leafy(p, (R() * 960) | 0, B + 20 + ((R() * 6) | 0), 8, 6, R);
    g.globalCompositeOperation = 'source-atop';
    p(0, 0, 960, 130, '#b4d4dc80');
  });
  return { far, mid };
}

export const HEDGE_HEIGHT = 27;
export const HEDGE_TILES = [1, 2, 3, 4].map((sd) =>
  makeSprite(16, HEDGE_HEIGHT, (p) => {
    const R = seededRandom(sd * 13);
    p(0, 3, 16, HEDGE_HEIGHT - 3, '#1c4a30');
    for (let i = 0; i < 16; i += 2) p(i, 1 + ((R() * 3) | 0), 2, 4, '#1c4a30');
    for (let i = 0; i < 16; i += 2) p(i, 2 + ((R() * 2) | 0), 2, 1, '#3c7c48');
    for (let i = 0; i < 9; i++) p((R() * 14) | 0, 7 + ((R() * 14) | 0), 2, 1, '#235638');
    p(0, HEDGE_HEIGHT - 3, 16, 3, '#12331f');
  }),
);
