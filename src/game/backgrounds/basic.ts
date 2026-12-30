import { VIEW_H } from '@/game/core/canvas';
import { PAL } from '@/game/core/palette';
import { makeSprite } from '@/game/core/pixels';
import { THEMES } from '@/game/world/tiles';
import type { Sprite, Theme } from '@/game/types';

/* ---------- фоны ---------- */
export function sky(th: Theme) {
  const t = THEMES[th];
  return makeSprite(480, VIEW_H, (p) => {
    const bands = t.sky ?? [];
    const n = bands.length;
    for (let i = 0; i < n; i++)
      p(0, Math.floor(((i * VIEW_H) / n) * 0.85), 480, Math.ceil((VIEW_H / n) * 0.85) + 2, bands[i]);
    p(0, Math.floor(VIEW_H * 0.85), 480, VIEW_H, bands[n - 1]);
    if ('stars' in t && t.stars)
      for (let i = 0; i < 60; i++) p((i * 97) % 480, (i * 53) % 60, 1, 1, i % 5 ? '#c8c0e8' : '#ffffff');
  });
}
export let CHURCH_SIL: Sprite | null = null;
export function farYard() {
  return makeSprite(640, 120, (p, g) => {
    const c = '#2a1f45';
    for (let x = 0; x < 640; x++) {
      const h = 30 + Math.sin(x / 40) * 10 + Math.sin(x / 13) * 4;
      p(x, 120 - h, 1, h, c);
    }
    if (CHURCH_SIL) {
      g.imageSmoothingEnabled = false;
      const sw = Math.round(CHURCH_SIL.width * 1.2),
        sh = Math.round(CHURCH_SIL.height * 1.2);
      g.drawImage(CHURCH_SIL, 170, 0, sw, sh);
      g.drawImage(CHURCH_SIL, 490, 0, sw, sh);
    }
  });
}
export function midYard() {
  return makeSprite(640, 130, (p) => {
    const hs = [
      [0, 70],
      [110, 90],
      [240, 60],
      [330, 80],
      [470, 74],
      [560, 90],
    ];
    for (const [x, w] of hs) {
      const h = 70 + (x % 3) * 8;
      p(x, 130 - h, w, h, '#3a3050');
      p(x, 130 - h, w, 3, '#4a4064');
      for (let wy = 0; wy < 5; wy++)
        for (let wx = 0; wx < Math.floor(w / 12); wx++) {
          const lit = (x + wx * 7 + wy * 13) % 5 < 2;
          p(x + 4 + wx * 12, 130 - h + 8 + wy * 12, 6, 7, lit ? PAL.y : '#2a2440');
          if (lit) p(x + 4 + wx * 12, 130 - h + 8 + wy * 12, 6, 1, '#fff0b0');
        }
      p(x + w / 2 - 1, 130 - h - 8, 2, 8, '#2a2440');
      p(x + w / 2 - 5, 130 - h - 8, 10, 1, '#2a2440');
    }
  });
}
export function farRiver() {
  return makeSprite(640, 120, (p) => {
    for (let x = 0; x < 640; x += 2) {
      const h = 26 + Math.sin(x / 30) * 6 + Math.sin(x / 7) * 3;
      p(x, 90 - h, 2, h, '#1a3a3a');
    }
    p(0, 90, 640, 30, '#2a4a7a');
    for (let i = 0; i < 40; i++) p((i * 61) % 640, 94 + ((i * 7) % 24), 8 + (i % 3) * 4, 1, '#4a70a8');
    for (let x = 380; x < 640; x += 24) {
      p(x, 40, 4, 50, '#14283a');
    }
    p(380, 40, 260, 4, '#14283a');
    for (let x = 380; x < 640; x += 12) p(x, 44, 1, 8, '#14283a');
  });
}
export function midRiver() {
  return makeSprite(640, 130, (p) => {
    for (let i = 0; i < 14; i++) {
      const x = i * 46 + 8;
      p(x, 100, 2, 30, '#2a3a2a');
      p(x - 3, 96, 8, 6, '#3a5a3a');
    }
    for (let i = 0; i < 30; i++) {
      const x = (i * 37) % 640;
      p(x, 112, 1, 18, '#4a6a3a');
      p(x + 2, 116, 1, 14, '#5a7a3a');
    }
    p(300, 104, 40, 8, '#5a3a2a');
    p(304, 100, 32, 4, '#7a5a3a');
    p(318, 70, 1, 32, '#8a8a8a');
    p(318, 70, 14, 1, '#8a8a8a');
  });
}
export function stairBg() {
  return makeSprite(640, 180, (p) => {
    p(0, 0, 640, 180, '#d0c8b8');
    for (let i = 0; i < 30; i++) p((i * 83) % 640, (i * 37) % 90, 10 + (i % 4) * 6, 1, '#b8b0a0');
    p(0, 96, 640, 84, '#3a7a5a');
    p(0, 96, 640, 3, '#2a5a40');
    p(0, 99, 640, 1, '#5a9a7a');
    for (let i = 0; i < 4; i++) {
      const x = i * 160 + 20;
      p(x, 40, 34, 56, '#6a3a1a');
      p(x + 2, 42, 30, 52, '#8a4a22');
      p(x + 11, 48, 12, 7, '#d8c890');
      p(x + 14, 50, 6, 1, PAL.k);
      p(x + 27, 68, 3, 3, PAL.y);
      p(x + 70, 30, 40, 40, '#2a3050');
      p(x + 72, 32, 36, 36, '#3a4a7a');
      p(x + 89, 32, 2, 36, '#d0c8b8');
      p(x + 72, 49, 36, 2, '#d0c8b8');
      p(x + 80, 36, 2, 2, '#ffffff');
      p(x + 120, 110, 24, 30, '#7a8a9a');
      for (let r = 0; r < 3; r++) p(x + 122, 114 + r * 8, 20, 5, '#5a6a7a');
    }
    p(250, 60, 70, 10, '#c8c0b0');
    p(252, 62, 6, 6, PAL.r);
    p(262, 62, 6, 6, PAL.r);
    p(272, 62, 6, 6, PAL.r);
  });
}
export function bossBg() {
  return makeSprite(640, 180, (p) => {
    p(0, 0, 640, 180, '#c89a5a');
    for (let y = 0; y < 120; y += 12)
      for (let x = 0; x < 640; x += 12) {
        p(x + ((y / 12) % 2) * 6 + 4, y + 4, 4, 4, '#a87a3a');
        p(x + ((y / 12) % 2) * 6 + 5, y + 5, 2, 2, '#e0b878');
      }
    p(0, 120, 640, 60, '#5a3a2a');
    p(0, 120, 640, 3, '#3a2418');
    p(300, 50, 44, 56, '#8a8a8a');
    p(302, 52, 40, 52, '#a8a8a8');
    for (let i = 0; i < 4; i++) {
      p(306 + i * 9, 58, 6, 10, '#e8e4dc');
      p(307 + i * 9, 60, 4, 2, PAL.r);
    }
    p(306, 74, 32, 22, '#6a6a6a');
    p(310, 78, 8, 8, '#2a2a2a');
    p(322, 80, 12, 1, PAL.y);
    for (const x of [40, 500]) {
      p(x, 30, 40, 90, '#6a3a1a');
      p(x + 3, 33, 34, 84, '#8a4a22');
      p(x + 30, 76, 3, 3, PAL.y);
      p(x + 12, 44, 16, 10, '#d8c890');
    }
  });
}
export function setChurchSilhouette(value: Sprite) {
  CHURCH_SIL = value;
}
