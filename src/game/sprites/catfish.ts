import { PAL } from '@/game/core/palette';
import { makeSprite, outlineSprite } from '@/game/core/pixels';
import type { Flag } from '@/game/types';

const catfishSprite = (m: Flag, st: Flag) =>
  outlineSprite(
    makeSprite(64, 34, (p) => {
      const B = '#26332e',
        M = '#43574a',
        L1 = '#5c7460',
        V = '#cfc6a2',
        V2 = '#a89c78';
      for (let x = 0; x < 12; x++) {
        const h = Math.round(10 - Math.abs(x - 3) * 0.9);
        p(x, 17 - h, 1, h * 2, x < 3 ? B : M);
        if (x % 3 === 0) p(x, 17 - h + 2, 1, h * 2 - 4, B);
      }
      for (let x = 9; x < 55; x++) {
        const h = Math.round(x < 44 ? 3 + ((x - 9) / 35) * 9 : 12 * Math.sqrt(Math.max(0, 1 - ((x - 44) / 11.5) ** 2))),
          y0 = 17 - h;
        for (let i = 0; i < h * 2; i++) {
          const v = i / (h * 2);
          p(
            x,
            y0 + i,
            1,
            1,
            v < 0.16
              ? B
              : v < 0.42
                ? (x * 7 + i * 5) % 11 < 2
                  ? B
                  : M
                : v < 0.62
                  ? (x * 3 + i * 7) % 13 < 2
                    ? M
                    : L1
                  : v < 0.86
                    ? V
                    : V2,
          );
        }
      }
      p(24, 5, 8, 5, B);
      p(26, 3, 5, 3, M);
      p(30, 23, 8, 3, M);
      p(28, 25, 7, 3, B);
      p(20, 20, 2, 1, B);
      p(38, 13, 1, 7, B);
      p(36, 14, 1, 5, B);
      if (st) {
        for (const [a, b] of [
          [0, 0],
          [1, 1],
          [2, 2],
          [3, 3],
          [0, 3],
          [1, 2],
          [2, 1],
          [3, 0],
        ])
          p(45 + a, 9 + b, 1, 1, PAL.w);
      } else {
        p(45, 9, 4, 4, PAL.w);
        p(47, 10, 2, 2, PAL.k);
        p(44, 8, 6, 1, B);
      }
      if (m) {
        p(46, 16, 9, 9, '#3a0f18');
        p(47, 17, 8, 7, '#8a2434');
        p(48, 21, 6, 2, '#d86a7a');
        p(47, 16, 8, 1, PAL.w);
        for (let i = 0; i < 4; i++) p(47 + i * 2, 17, 1, 1, PAL.w);
      } else {
        p(43, 19, 12, 1, '#141a16');
        p(42, 18, 1, 1, '#141a16');
      }
      for (let i = 0; i < 9; i++) {
        p(53 + i, Math.round(14 - Math.sin(i / 3) * 4), 1, 1, B);
        p(50 + Math.round(i * 0.8), 24 + i, 1, 1, B);
      }
      for (let i = 0; i < 6; i++) p(46 - Math.round(i * 0.3), 25 + i, 1, 1, B);
      p(33, 4, 17, 2, '#e6c868');
      p(33, 5, 17, 1, '#b8963a');
      p(36, 0, 10, 4, '#e6c868');
      p(36, 3, 10, 1, PAL.r);
      p(36, 0, 10, 1, '#f6e29a');
      p(48, 1, 1, 3, '#c8c8c8');
      p(49, 3, 1, 1, '#c8c8c8');
    }),
  );
export const CATFISH = { n: catfishSprite(0, 0), o: catfishSprite(1, 0), s: catfishSprite(0, 1) };
export const TUB = outlineSprite(
  makeSprite(52, 20, (p) => {
    p(0, 0, 52, 3, '#ffffff');
    p(2, 3, 48, 11, '#e4e8f0');
    p(4, 12, 44, 3, '#b8c0d0');
    p(5, 15, 4, 5, PAL.y);
    p(43, 15, 4, 5, PAL.y);
    p(4, 4, 2, 8, '#ffffff');
  }),
);
