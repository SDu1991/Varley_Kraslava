import { IMAGES, loadImage } from '@/game/assets';
import { bareTrees } from '@/game/backgrounds/seasonMode';
import { bareBg, limbs } from '@/game/backgrounds/trees';
import { seededRandom } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { context, makeSprite } from '@/game/core/pixels';
import type { Flag } from '@/game/types';

export const ORTHODOX_CHURCH = loadImage(IMAGES.orthodoxChurch);
export const CATHOLIC_CHURCH = loadImage(IMAGES.catholicChurch);

/** Силуэт костёла для дальнего плана двора: тёмный, только окна светятся. */
export function churchSilhouette() {
  const w = CATHOLIC_CHURCH.naturalWidth,
    h = CATHOLIC_CHURCH.naturalHeight,
    src = context(makeSprite(w, h, (_, g) => g.drawImage(CATHOLIC_CHURCH, 0, 0))).getImageData(0, 0, w, h).data;
  return makeSprite(w, h, (p) => {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (src[i + 3] < 100) continue;
        const lit = src[i] > 240 && src[i + 1] > 185 && src[i + 1] < 225 && src[i + 2] < 140;
        p(x, y, 1, 1, lit ? PAL.y : '#221838');
      }
  });
}
export function farStreet() {
  return makeSprite(640, 130, (p) => {
    const R = seededRandom(7);
    for (let x = 0; x < 640; x++) {
      const h =
        34 +
        Math.sin(x / 55) * 12 +
        Math.sin(x / 17) * 4 +
        (Math.abs(x - 330) < 120 ? 24 * Math.cos((((x - 330) / 120) * Math.PI) / 2) : 0);
      p(x, 130 - h, 1, h, '#3a2a55');
    }
    for (let i = 0; i < 70; i++) {
      const x = Math.floor(R() * 640),
        y = 86 + Math.floor(R() * 30);
      const r = 4 + Math.floor(R() * 5);
      if (bareTrees) bareBg(p, x, y + r, r * 3, { c: '#2e2448', c2: '#52436e' });
      else {
        p(x - r, y - r, r * 2, r * 2, '#2e2448');
        p(x - r + 2, y - r + 1, r, 2, '#463864');
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = Math.floor(R() * 640),
        y = 96 + Math.floor(R() * 14);
      if (Math.abs(x - 330) < 50) continue;
      p(x, y, 10, 7, '#4a3a62');
      p(x + 2, y + 2, 2, 2, R() < 0.6 ? PAL.y : '#2e2448');
      p(x - 1, y - 3, 12, 3, '#2e2448');
    }
  });
}
export function midStreet() {
  return makeSprite(640, 112, (p) => {
    const R = seededRandom(21),
      B = 112;
    const walls = ['#e8c878', '#e4aca0', '#e0dcc8', '#a8ccb8', '#d4b08c', '#c8d0e0'],
      roofs = ['#8a3a2a', '#6a7080', '#7a4a3a', '#5a6070'];
    const win = (x: number, y: number, lit: Flag, w = 7, h = 10) => {
      p(x - 1, y - 1, w + 2, h + 2, '#f4f0e8');
      p(x, y, w, h, lit ? '#ffd27a' : '#3a4466');
      if (lit) p(x, y, w, 2, '#fff0b8');
      p(x + Math.floor(w / 2), y, 1, h, '#f4f0e8');
      p(x, y + Math.floor(h / 3), w, 1, '#f4f0e8');
      p(x - 1, y + h + 1, w + 2, 1, '#8a8070');
    };
    const roofHip = (x: number, w: number, top: number, rh: number, col: string) => {
      for (let r = 0; r < rh; r++) {
        const ins = Math.round((rh - 1 - r) * 1.3);
        p(x - 3 + ins, top + r, w + 6 - ins * 2, 1, bareTrees && r < rh * 0.5 ? '#e8f0fa' : col);
      }
      for (let s = x; s < x + w; s += 5) p(s, top + 3, 1, rh - 3, '#00000030');
      p(x - 3, top + rh - 1, w + 6, 1, '#00000050');
    };
    const sign = (x: number, y: number, w: number, col: string) => {
      p(x, y, w, 7, col);
      p(x, y, w, 1, '#ffffff40');
      for (let i = 2; i < w - 2; i += 3) if (R() < 0.8) p(x + i, y + 2, 2, 3, '#f4f0e8');
    };
    let x = 2;
    const seq = ['p1', 'w1', 'p1b', 'gap', 'w2', 'p1', 'w1', 'p1b', 'gap', 'w2', 'p1', 'w1'];
    let k = 0;
    while (x < 620) {
      const t = seq[k++ % seq.length];
      if (t === 'p2') {
        const w = 70,
          h = 58,
          c = walls[Math.floor(R() * walls.length)];
        roofHip(x, w, B - h - 14, 15, roofs[0]);
        p(x, B - h, w, h, c);
        p(x, B - h, w, 2, '#ffffff50');
        p(x, B - 6, w, 6, '#8a7a6a');
        p(x, B - h + 26, w, 2, '#00000025');
        for (let i = 0; i < 5; i++) {
          win(x + 6 + i * 13, B - h + 8, R() < 0.4);
          if (i !== 2) win(x + 6 + i * 13, B - h + 33, R() < 0.5);
        }
        p(x + 31, B - 24, 10, 18, '#6a4a2a');
        p(x + 30, B - 26, 12, 2, '#5a3a2a');
        sign(x + 20, B - h + 28 - 1, 30, '#2a5a3a');
        p(x + w - 12, B - h - 20, 5, 8, '#7a3a2a');
        x += w + 4;
      } else if (t === 'p1') {
        const w = 50,
          h = 34,
          c = walls[Math.floor(R() * walls.length)];
        roofHip(x, w, B - h - 16, 17, roofs[Math.floor(R() * 4)]);
        p(x, B - h, w, h, c);
        p(x, B - 5, w, 5, '#8a7a6a');
        win(x + 6, B - h + 9, R() < 0.5);
        win(x + 37, B - h + 9, R() < 0.5);
        p(x + 20, B - 24, 11, 19, '#4a6a8a');
        p(x + 21, B - 23, 9, 8, '#ffd27a');
        sign(x + 15, B - h + 1, 21, '#8a2a2a');
        p(x + 8, B - h - 24, 4, 8, '#6a3a2a');
        p(x + 20, B - h - 13, 9, 7, '#f4f0e8');
        p(x + 21, B - h - 12, 7, 5, '#3a4466');
        x += w + 4;
      } else if (t === 'p1b') {
        const w = 64,
          h = 32,
          c = walls[Math.floor(R() * walls.length)];
        roofHip(x, w, B - h - 14, 15, roofs[Math.floor(R() * 4)]);
        p(x, B - h, w, h, c);
        p(x, B - h, w, 2, '#ffffff50');
        p(x, B - 5, w, 5, '#8a7a6a');
        for (const wx of [6, 19, 40, 53]) win(x + wx, B - h + 9, R() < 0.5);
        p(x + 29, B - 24, 8, 19, '#6a4a2a');
        p(x + 28, B - 26, 10, 2, '#5a3a2a');
        sign(x + 22, B - h - 1, 22, '#2a5a3a');
        p(x + 50, B - h - 22, 4, 8, '#6a3a2a');
        x += w + 4;
      } else if (t === 'w1') {
        const w = 40,
          h = 30,
          c = R() < 0.5 ? '#6a8a5a' : '#8a6040';
        for (let r = 0; r < 20; r++) {
          const half = Math.round((r / 20) * (w / 2 + 3));
          p(x + w / 2 - half, B - h - 20 + r, half * 2, 1, r < 2 ? '#5a4a40' : '#3a3a48');
        }
        p(x + 3, B - h - 14, w - 6, 14, c);
        for (let r = 0; r < 14; r += 3) p(x + 3, B - h - 14 + r, w - 6, 1, '#00000030');
        p(x, B - h, w, h, c);
        for (let r = 0; r < h; r += 3) p(x, B - h + r, w, 1, '#00000028');
        p(x + w / 2 - 3, B - h - 10, 6, 7, '#f4f0e8');
        p(x + w / 2 - 2, B - h - 9, 4, 5, R() < 0.5 ? '#ffd27a' : '#3a4466');
        for (const wx of [x + 6, x + w - 14]) {
          p(wx - 2, B - h + 5, 12, 2, '#f4f0e8');
          p(wx + 3, B - h + 3, 2, 2, '#f4f0e8');
          win(wx, B - h + 8, R() < 0.55, 8, 10);
          p(wx - 3, B - h + 8, 2, 10, '#3a6a8a');
          p(wx + 9, B - h + 8, 2, 10, '#3a6a8a');
        }
        p(x, B - 4, w, 4, '#5a4a3a');
        x += w + 4;
      } else if (t === 'w2') {
        const w = 58,
          h = 32,
          c = R() < 0.5 ? '#7a9ab0' : '#9a7a50';
        p(x - 3, B - h - 12, w + 6, 12, '#5a5a66');
        for (let s = x; s < x + w; s += 4) p(s, B - h - 12, 1, 12, '#4a4a56');
        p(x, B - h, w, h, c);
        for (let r = 0; r < h; r += 3) p(x, B - h + r, w, 1, '#00000028');
        for (let i = 0; i < 3; i++) {
          const wx = x + 6 + i * 18;
          p(wx - 2, B - h + 4, 12, 2, '#f4f0e8');
          win(wx, B - h + 7, R() < 0.5, 8, 11);
        }
        p(x + w - 8, B - h - 18, 4, 8, '#6a3a2a');
        p(x, B - 4, w, 4, '#5a4a3a');
        x += w + 4;
      } else if (t === 'corner') {
        const w = 60,
          h = 64,
          c = '#d8c0a0';
        p(x - 2, B - h - 8, w + 4, 8, '#4a5060');
        for (let s = x; s < x + w; s += 6) {
          p(s + 1, B - h - 14, 4, 6, '#4a5060');
          p(s + 2, B - h - 12, 2, 3, '#3a4466');
        }
        p(x, B - h, w, h, c);
        p(x, B - h, w, 3, '#efe0c8');
        p(x, B - h + 30, w, 3, '#efe0c8');
        for (let i = 0; i < 4; i++) {
          win(x + 5 + i * 14, B - h + 9, R() < 0.4);
          win(x + 5 + i * 14, B - h + 38, R() < 0.5);
        }
        p(x + 4, B - 30, 52, 4, '#2a4a8a');
        sign(x + 8, B - 28, 44, '#2a4a8a');
        p(x, B - 6, w, 6, '#8a7a6a');
        x += w + 4;
      } else {
        const tx = x + 14;
        if (bareTrees) limbs(p, tx + 1, B, 56, x + 3);
        else {
          p(tx, B - 26, 3, 26, '#4a3a2a');
          p(tx - 12, B - 56, 28, 26, '#3a6a3a');
          p(tx - 15, B - 48, 34, 14, '#3a6a3a');
          p(tx - 8, B - 54, 10, 6, '#5a8a4a');
          p(tx + 4, B - 42, 8, 5, '#2a5a2a');
        }
        for (let i = 0; i < 4; i++) p(x + i * 8, B - 14, 2, 14, '#6a4a2a');
        p(x, B - 12, 32, 2, '#6a4a2a');
        p(x, B - 6, 32, 2, '#6a4a2a');
        x += 34;
      }
    }
  });
}
