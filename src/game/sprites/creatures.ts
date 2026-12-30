import { PAL } from '@/game/core/palette';
import { makeSprite, mirroredSprite, outlineSprite } from '@/game/core/pixels';
import type { Flag } from '@/game/types';

/* ---------- враги и предметы ---------- */
export const GULL = [0, 1].map((f) =>
  mirroredSprite(16, 12, (p) => {
    const w = '#f4f4f0',
      g = '#a8b0bc',
      hd = '#4a3020';
    p(3, 5, 9, 5, w);
    p(11, 3, 4, 4, hd);
    p(12, 4, 1, 1, PAL.w);
    p(15, 5, 1, 1, PAL.r);
    p(14, 5, 1, 1, PAL.r);
    p(1, 6, 3, 2, w);
    p(0, 6, 1, 1, PAL.k);
    p(5, 10, 1, 2, PAL.r);
    p(8, 10, 1, 2, PAL.r);
    if (f) {
      p(4, 0, 6, 5, g);
      p(4, 0, 2, 2, PAL.k);
    } else {
      p(3, 6, 8, 3, g);
      p(3, 8, 2, 1, PAL.k);
    }
  }),
);
export const FROG = [0, 1].map((f) =>
  mirroredSprite(11, 8, (p) => {
    const g = '#5aa83a',
      d = '#2f6a2a';
    p(2, 3, 7, 4, g);
    p(2, 1, 3, 3, g);
    p(6, 1, 3, 3, g);
    p(3, 2, 1, 1, PAL.k);
    p(7, 2, 1, 1, PAL.k);
    p(3, 5, 5, 1, '#c8e890');
    if (f) {
      p(0, 6, 3, 2, d);
      p(8, 6, 3, 2, d);
    } else {
      p(1, 7, 2, 1, d);
      p(8, 7, 2, 1, d);
    }
  }),
);
export const HEDGE = [0, 1].map((f) =>
  mirroredSprite(16, 10, (p) => {
    const s = '#8a7e70',
      t = '#d8d0c0',
      d = '#4a4038';
    p(2, 3, 10, 6, s);
    for (let i = 0; i < 6; i++) {
      p(1 + i * 2, 1 + (i % 2), 1, 3, d);
      p(1 + i * 2, 1 + (i % 2), 1, 1, t);
    }
    p(0, 4, 2, 3, d);
    p(0, 4, 1, 1, t);
    p(11, 4, 4, 4, '#e8c8a0');
    p(15, 6, 1, 1, '#e86a8a');
    p(13, 5, 1, 1, PAL.k);
    p(3 + f, 9, 2, 1, d);
    p(8 - f, 9, 2, 1, d);
  }),
);
export const SQUIRREL = [0, 1].map((f) =>
  mirroredSprite(14, 13, (p) => {
    const o = '#c86a2a',
      l = '#f0c08a';
    p(0, 1 + f, 5, 9, o);
    p(1, 0 + f, 3, 2, '#e88a4a');
    p(5, 5, 6, 6, o);
    p(6, 7, 3, 4, l);
    p(8, 1, 5, 5, o);
    p(9, 0, 1, 2, o);
    p(12, 0, 1, 2, o);
    p(11, 2, 1, 1, PAL.k);
    p(13, 3, 1, 1, PAL.k);
    p(6, 11, 2, 2, o);
    p(9, 11, 2, 2, o);
  }),
);
export const ROACH = [0, 1].map((f) =>
  mirroredSprite(16, 9, (p) => {
    const b = '#6a2a0e',
      hi = '#c8703a',
      d = '#2a1006';
    p(2, 3, 10, 4, b);
    p(3, 2, 8, 1, b);
    p(4, 3, 6, 1, hi);
    p(3, 4, 1, 1, '#e89a5a');
    p(7, 3, 1, 4, d);
    p(12, 3, 2, 3, d);
    p(13, 2, 1, 1, d);
    p(14, 1, 1, 1, d);
    p(15, 0, 1, 1, d);
    p(14, 3, 1, 1, d);
    p(15, 2, 1, 1, d);
    p(1, 4, 1, 2, b);
    for (let i = 0; i < 3; i++) {
      p(3 + i * 3 + f, 7, 1, 2, d);
      p(4 + i * 3 - f, 7, 1, 1, d);
    }
  }),
);
export const ROACHF = mirroredSprite(14, 8, (p) => {
  p(1, 5, 12, 2, '#6a3a1a');
  p(2, 5, 8, 1, '#a8642a');
  p(12, 4, 1, 1, '#3a2010');
});
export const DOG = [0, 1, 2].map((f) =>
  mirroredSprite(20, 14, (p) => {
    const t = '#c8a070',
      d = '#6a4a2a',
      wh = '#f0e4cc';
    p(1, 3, 2, 2, t);
    p(3, 4, 11, 6, t);
    p(5, 6, 7, 4, wh);
    p(12, 1, 7, 7, t);
    p(13, 6, 6, 2, wh);
    p(12, 0, 2, 3, d);
    p(17, 0, 2, 2, d);
    p(15, 2, 1, 1, PAL.k);
    p(18, 3, 2, 2, d);
    p(16, 7, 2, 1, PAL.r);
    p(12, 7, 2, 2, PAL.r);
    p(13, 8, 1, 1, PAL.y);
    const lg = [
      [4, 10],
      [7, 10],
      [10, 10],
      [12, 10],
    ];
    lg.forEach(([x, y], i) => {
      const o = f === 1 ? (i % 2 ? 1 : -1) : f === 2 ? (i % 2 ? -1 : 1) : 0;
      p(x + o, y, 2, 3, i % 2 ? d : t);
    });
  }),
);
export const PIGEON = [0, 1].map((f) =>
  mirroredSprite(14, 11, (p) => {
    const g = PAL.gr,
      gd = PAL.grd;
    p(2, 4, 8, 5, g);
    p(9, 2, 3, 4, gd);
    p(10, 2, 2, 2, '#4a8a7a');
    p(12, 3, 2, 1, PAL.y);
    p(11, 2, 1, 1, PAL.r);
    p(1, 6, 2, 2, gd);
    p(4, 9, 1, 2, PAL.o);
    p(7, 9, 1, 2, PAL.o);
    if (f) p(3, 0, 6, 4, '#a8a8bc');
    else p(3, 6, 7, 3, '#a8a8bc');
  }),
);
export const GRANNY = [0, 1, 2].map((f) =>
  mirroredSprite(18, 24, (p) => {
    const sc = PAL.r,
      dr = '#6a3aa8';
    p(4, 1, 9, 4, sc);
    p(5, 1, 1, 1, PAL.w);
    p(9, 2, 1, 1, PAL.w);
    p(11, 1, 1, 1, PAL.w);
    p(3, 4, 11, 1, sc);
    p(5, 4, 7, 6, PAL.sk);
    p(6, 6, 2, 1, PAL.k);
    p(9, 6, 2, 1, PAL.k);
    p(6, 6, 5, 1, '#8a8aa0');
    p(7, 9, 3, 1, PAL.rd);
    p(3, 5, 2, 4, sc);
    p(3, 10, 11, 10, dr);
    for (let i = 0; i < 6; i++) p(4 + ((i * 3) % 10), (11 + i * 1.5) | 0, 1, 1, '#f0a0d0');
    p(4, 20, 3, 3, '#3a2a20');
    p(10, 20, 3, 3, '#3a2a20');
    if (f === 2) {
      p(12, 4, 6, 3, '#9aa8b8');
      p(12, 4, 6, 1, '#c8d4e0');
      p(13, 7, 2, 3, PAL.sk);
    } else {
      p(1, 12 + f, 16, 4, '#9aa8b8');
      p(1, 12 + f, 16, 1, '#c8d4e0');
      p(3, 13 + f, 12, 1, '#7ac0f0');
      p(2, 15 + f, 2, 2, PAL.sk);
      p(14, 15 + f, 2, 2, PAL.sk);
    }
    if (f === 1) {
      p(5, 6, 2, 1, PAL.k);
      p(10, 6, 2, 1, PAL.k);
    }
  }),
);
export const CAT = [0, 1].map((f) =>
  mirroredSprite(14, 12, (p) => {
    const c = '#7a7a8e',
      cd = '#55556a';
    p(2, 6, 8, 5, c);
    p(8, 2, 6, 6, c);
    p(8, 0, 2, 3, c);
    p(12, 0, 2, 3, c);
    p(9, 1, 1, 1, '#e8a0b0');
    p(12, 1, 1, 1, '#e8a0b0');
    p(9, 4, 1, 1, f ? PAL.k : '#9ad040');
    p(12, 4, 1, 1, f ? PAL.k : '#9ad040');
    p(10, 6, 2, 1, '#e8a0b0');
    p(3, 10, 2, 2, cd);
    p(7, 10, 2, 2, cd);
    if (f) {
      p(0, 1, 2, 6, c);
      p(1, 0, 2, 2, c);
    } else {
      p(0, 8, 3, 2, c);
      p(0, 6, 1, 2, c);
    }
  }),
);
/* босс: сосед */
function neighbourSprite(o: { ang?: Flag; drill?: Flag; st?: Flag }) {
  return mirroredSprite(24, 30, (p) => {
    const sk = PAL.sk,
      tk = '#f4f0e8',
      pa = '#2a3a9a';
    p(7, 0, 9, 2, sk);
    p(6, 2, 11, 8, sk);
    p(5, 3, 2, 3, '#8a8a8a');
    p(16, 3, 2, 3, '#8a8a8a');
    p(8, 4, 2, 1, PAL.k);
    p(13, 4, 2, 1, PAL.k);
    if (o.ang) {
      p(7, 3, 3, 1, PAL.k);
      p(13, 3, 3, 1, PAL.k);
    }
    p(8, 7, 7, 2, '#5a3a20');
    p(10, 9, 3, 1, PAL.rd);
    p(11, 5, 2, 2, PAL.sd);
    p(4, 10, 15, 10, tk);
    p(5, 10, 2, 4, sk);
    p(16, 10, 2, 4, sk);
    p(7, 13, 9, 8, '#f8f4ec');
    p(6, 18, 11, 3, sk);
    p(10, 19, 1, 1, PAL.sd);
    p(5, 21, 13, 6, pa);
    p(5, 21, 1, 6, PAL.w);
    p(17, 21, 1, 6, PAL.w);
    p(4, 27, 6, 3, '#3a2a20');
    p(13, 27, 6, 3, '#3a2a20');
    if (o.st) {
      p(4, 27, 6, 2, PAL.y);
    }
    p(1, 11, 4, 7, sk);
    p(19, 11, 4, 7, sk);
    if (o.drill) {
      p(19, 14, 4, 4, PAL.o);
      p(23, 15, 1, 2, '#8a8a8a');
      p(20, 18, 2, 3, '#3a3a3a');
    } else {
      p(19, 17, 5, 3, PAL.o);
      p(23, 18, 1, 1, '#8a8a8a');
    }
    if (o.st) {
      p(7, 4, 3, 1, PAL.w);
      p(13, 4, 3, 1, PAL.w);
      p(8, -1, 1, 1, PAL.y);
    }
  });
}
export const NEIGHBOUR = {
  walk: neighbourSprite({}),
  ang: neighbourSprite({ ang: 1, drill: 1 }),
  stun: neighbourSprite({ st: 1 }),
};
/* Петрович-холодильник для заставки */
export const PETROVICH = outlineSprite(
  makeSprite(26, 40, (p) => {
    p(0, 0, 26, 40, '#e8e8e0');
    p(0, 14, 26, 1, '#a8a8a0');
    p(22, 4, 2, 8, '#a8a8a0');
    p(22, 18, 2, 10, '#a8a8a0');
    p(5, 22, 4, 4, PAL.k);
    p(15, 22, 4, 4, PAL.k);
    p(6, 23, 1, 1, PAL.w);
    p(16, 23, 1, 1, PAL.w);
    p(8, 30, 10, 2, PAL.k);
    p(9, 32, 8, 1, '#d85a5a');
    p(3, 4, 10, 3, '#c8c8c0');
    p(4, 5, 8, 1, PAL.r);
    p(0, 38, 26, 2, '#8a8a80');
  }),
);
/* ---------- живность парка: утка, дед и челюсть ---------- */
export const DUCK = [0, 1].map((f) =>
  mirroredSprite(17, 14, (p) => {
    const w = '#c8bca8',
      b = '#7a6448',
      g = '#2a7a4a';
    p(1, 6, 11, 5, b);
    p(0, 5, 3, 2, b);
    p(3, 7, 7, 3, w);
    p(4, 8, 5, 1, '#4a6ad0');
    p(10, 1, 5, 5, g);
    p(10, 5, 3, 3, g);
    p(10, 6, 3, 1, PAL.w);
    p(13, 2, 1, 1, PAL.k);
    p(15, 3, 2, 2, PAL.y);
    p(f ? 3 : 5, 11, 2, 2, PAL.o);
    p(f ? 8 : 7, 11, 2, 2, PAL.o);
  }),
);
export const GRANDPA = [0, 1].map((o) =>
  mirroredSprite(18, 24, (p) => {
    p(4, 1, 9, 3, '#5a5a4a');
    p(3, 4, 12, 1, '#4a4a3a');
    p(5, 5, 8, 6, PAL.sk);
    p(7, 6, 1, 1, PAL.k);
    p(10, 6, 1, 1, PAL.k);
    p(8, 7, 2, 2, PAL.sd);
    p(4, 9, 10, o ? 3 : 5, '#e8e8e0');
    p(6, o ? 12 : 14, 6, o ? 2 : 1, '#e8e8e0');
    p(7, 10, 4, 1, o ? PAL.rd : '#5a2a2a');
    p(4, 14, 10, 6, '#4a5a3a');
    p(8, 14, 1, 6, '#3a4a2a');
    p(4, 19, 11, 2, '#4a4a5a');
    p(12, 20, 3, 3, '#4a4a5a');
    p(4, 20, 3, 3, '#4a4a5a');
    p(12, 22, 4, 2, '#2a2a2a');
    p(3, 22, 4, 2, '#2a2a2a');
    p(15, 12, 1, 12, '#8a5a2a');
    p(14, 11, 3, 1, '#8a5a2a');
  }),
);
