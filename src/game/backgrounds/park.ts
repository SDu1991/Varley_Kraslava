import { IMAGES, loadImage } from '@/game/assets';
import { bareTrees } from '@/game/backgrounds/seasonMode';
import { limbs } from '@/game/backgrounds/trees';
import { seededRandom } from '@/game/core/math';
import { makeSprite } from '@/game/core/pixels';
import type { Sprite } from '@/game/types';

/* ---------- парк Плятеров: фон ---------- */
export function farPark() {
  return makeSprite(640, 130, (p) => {
    for (let x = 0; x < 640; x++) {
      const h = 30 + Math.sin(x / 70) * 10 + Math.sin(x / 23) * 4;
      p(x, 130 - h, 1, h, '#4a6a7a');
    }
    p(0, 112, 640, 4, '#e8c890');
    for (let i = 0; i < 30; i++) p((i * 53) % 640, 113 + (i % 3), 6 + (i % 4) * 3, 1, '#fff0c8');
    for (let x = 0; x < 640; x += 3) {
      const h = 10 + Math.sin(x / 11) * 4 + Math.sin(x / 5) * 2;
      p(x, 104 - h, 3, h, '#3a5a5a');
    }
  });
}
export const PALACE = loadImage(IMAGES.palace);
export let PARK2: Sprite | null = null;
export function midPark(noPal?: boolean) {
  return makeSprite(640, 112, (p, g) => {
    const R = seededRandom(33),
      B = 112;
    const tree = (x: number, s: number, c1: string, c2: string) => {
      if (bareTrees) {
        for (let i = 0; i < 21; i++) R();
        limbs(p, x, B, 62 * s, x * 3 + 5);
        return;
      }
      p(x - 2, B - 30 * s, 5, 30 * s, '#4a3420');
      for (let i = 0; i < 7; i++) {
        const ox = Math.round((R() - 0.5) * 30 * s),
          oy = Math.round(R() * 18 * s),
          r = Math.round((10 + R() * 6) * s);
        p(x + ox - r, B - 40 * s - oy - r, r * 2, r * 2, i % 2 ? c1 : c2);
      }
      p(x - 8 * s, B - 58 * s, 10 * s, 5 * s, '#7ab05a');
    };
    const hedge = (x: number, w: number) => {
      p(x, B - 12, w, 12, '#2f6a3a');
      p(x, B - 12, w, 2, '#4a8a4a');
    };
    /* дворец (по картинке) */
    if (!noPal && PALACE.complete && PALACE.naturalWidth) g.drawImage(PALACE, 215, B - PALACE.naturalHeight - 2);
    /* грот со львом */
    const gx = 470;
    p(gx, B - 30, 56, 30, '#7a746a');
    for (let i = 0; i < 14; i++) p(gx + ((i * 13) % 52), B - 28 + ((i * 7) % 24), 5, 3, '#5e5a52');
    for (let r = 0; r < 16; r++) {
      const half = Math.round(Math.sqrt(1 - ((16 - r) / 16) ** 2) * 11);
      p(gx + 28 - half, B - 16 - 16 + r + 16, half * 2, 1, '#1e1a18');
    }
    p(gx + 17, B - 16, 22, 16, '#1e1a18');
    p(gx - 2, B - 34, 60, 4, '#d8d4cc');
    for (let i = 0; i < 10; i++) p(gx + i * 6, B - 40, 2, 6, '#d8d4cc');
    p(gx - 2, B - 42, 60, 2, '#d8d4cc');
    p(gx + 22, B - 52, 14, 10, '#b8b0a0');
    p(gx + 30, B - 58, 8, 8, '#b8b0a0');
    p(gx + 33, B - 59, 6, 4, '#8a7a5a');
    p(gx + 21, B - 48, 3, 6, '#b8b0a0');
    p(gx + 36, B - 55, 1, 1, '#2a2a2a');
    /* деревья и живые изгороди */
    (noPal
      ? [
          [20, 1.3],
          [70, 1.1],
          [120, 1.4],
          [190, 1.2],
          [250, 1.5],
          [300, 1.2],
          [345, 1.6],
          [395, 1.1],
          [430, 1.3],
          [560, 1.5],
          [610, 1.1],
        ]
      : [
          [20, 1.3],
          [70, 1.1],
          [120, 1.4],
          [190, 1.2],
          [430, 1.3],
          [560, 1.5],
          [610, 1.1],
        ]
    ).forEach(([x, s], i) => tree(x, s, i % 2 ? '#2f5a2e' : '#3a6a34', '#4a7a3a'));
    hedge(0, 60);
    hedge(150, 80);
    hedge(410, 50);
    hedge(540, 100);
    for (let x = 230; x < 420; x += 10) {
      p(x, B - 8, 2, 8, '#2a2a2a');
    }
    p(230, B - 8, 190, 1, '#2a2a2a');
  });
}
/** Парк без дворца на заднем плане: рисуем, только когда он впервые понадобился. */
export const quietPark = () => (PARK2 ??= midPark(true));
