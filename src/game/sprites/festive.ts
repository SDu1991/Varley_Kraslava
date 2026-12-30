import { seededRandom } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { makeSprite, outlinedSprite } from '@/game/core/pixels';

/* ---------- праздники по сезонам ---------- */
export const NEW_YEAR_TREE = [0, 1].map((f) =>
  outlinedSprite(46, 74, (p) => {
    const R = seededRandom(5),
      G = ['#12381f', '#1c5230', '#2a7040', '#46945a'];
    p(20, 64, 6, 8, '#5a3a20');
    p(20, 64, 2, 8, '#7a5230');
    for (let t = 0; t < 4; t++) {
      const y0 = 8 + t * 14,
        h = 20,
        w0 = 5 + t * 3,
        w1 = 14 + t * 9;
      for (let y = 0; y < h; y++) {
        const w = Math.round(w0 + ((w1 - w0) * y) / h);
        for (let x = 0; x < w; x++) {
          const X = 23 - (w >> 1) + x,
            n = R();
          p(
            X,
            y0 + y,
            1,
            1,
            y > h - 3 && n < 0.35
              ? '#eef4fc'
              : x < w * 0.3
                ? G[n < 0.6 ? 2 : 3]
                : x > w * 0.75
                  ? G[0]
                  : G[n < 0.5 ? 1 : 2],
          );
        }
      }
    }
    const L = [
      [23, 16],
      [18, 22],
      [28, 24],
      [20, 31],
      [26, 34],
      [15, 37],
      [32, 39],
      [22, 42],
      [12, 49],
      [29, 47],
      [37, 52],
      [19, 53],
      [25, 58],
      [9, 61],
      [34, 61],
      [16, 62],
      [40, 63],
    ];
    L.forEach(([x, y], i) => {
      const c = [PAL.r, PAL.y, PAL.c, PAL.o, '#f08ac8'][i % 5],
        on = (i + f) % 2;
      p(x, y, 3, 3, c);
      p(x, y, 1, 1, '#fff');
      if (on) {
        p(x - 1, y + 1, 1, 1, c + '90');
        p(x + 3, y + 1, 1, 1, c + '90');
      }
    });
    p(22, 2, 3, 9, PAL.y);
    p(19, 5, 9, 3, PAL.y);
    p(22, 5, 3, 3, '#fff6c0');
  }),
);
export const SNOWMAN = outlinedSprite(20, 28, (p) => {
  const c = (x: number, y: number, r: number) => {
    for (let j = -r; j <= r; j++) {
      const w = Math.round(Math.sqrt(r * r - j * j));
      p(x - w, y + j, w * 2 + 1, 1, j > r * 0.4 ? '#c8d8ec' : '#f4f8ff');
    }
  };
  c(10, 21, 6);
  c(10, 12, 4);
  p(6, 4, 9, 2, PAL.cp);
  p(7, 1, 7, 4, PAL.cp);
  p(3, 5, 4, 1, PAL.cd);
  p(8, 11, 2, 2, PAL.k);
  p(11, 11, 2, 2, PAL.k);
  p(9, 13, 6, 1, PAL.o);
  p(10, 18, 1, 1, PAL.k);
  p(10, 21, 1, 1, PAL.k);
  p(1, 16, 5, 1, '#5a3a20');
  p(15, 15, 5, 1, '#5a3a20');
});
export const BONFIRE = [0, 1, 2, 3].map((f) =>
  outlinedSprite(30, 46, (p) => {
    p(14, 20, 3, 26, '#5a3a20');
    p(14, 20, 1, 26, '#8a5a30');
    p(9, 17, 13, 6, '#6a4424');
    p(9, 17, 13, 1, '#9a6a3a');
    p(9, 20, 13, 1, '#3a2414');
    const R = seededRandom(f * 37 + 9);
    for (let x = 0; x < 13; x++) {
      const m = Math.abs(x - 6),
        h = Math.round(16 - m * 1.7 + R() * 5 - 2);
      for (let y = 0; y < h; y++) {
        const k = y / h;
        p(
          9 + x + (k > 0.6 ? (f % 2 ? 1 : -1) : 0),
          16 - y,
          1,
          1,
          k < 0.35 ? '#fff0a0' : k < 0.6 ? PAL.y : k < 0.82 ? PAL.o : PAL.r,
        );
      }
    }
    p(4, 41, 22, 2, '#4a3020');
    p(2, 43, 26, 3, '#3a2414');
  }),
);
export const LIGO_TABLE = outlinedSprite(34, 20, (p) => {
  p(0, 8, 34, 3, '#b07a4a');
  p(0, 8, 34, 1, '#d09a62');
  p(3, 11, 3, 9, '#7a5230');
  p(28, 11, 3, 9, '#7a5230');
  p(3, 3, 10, 5, '#f2d06a');
  p(3, 3, 10, 1, '#fff0b0');
  p(5, 5, 1, 1, '#c89a30');
  p(9, 6, 1, 1, '#c89a30');
  for (const x of [16, 24]) {
    p(x, 2, 5, 6, '#d08a20');
    p(x, 1, 5, 2, '#fff8e8');
    p(x + 5, 3, 1, 4, '#d8e4ee');
  }
});
export const WREATH = outlinedSprite(15, 15, (p) => {
  for (let a = 0; a < 24; a++) {
    const x = 7 + Math.cos((a / 24) * 6.28) * 5,
      y = 7 + Math.sin((a / 24) * 6.28) * 5;
    p(Math.round(x) - 1, Math.round(y) - 1, 3, 3, a % 2 ? '#2f7a34' : '#58a83e');
  }
  const flowers: [number, number, string][] = [
    [2, 5, '#fff'],
    [7, 1, PAL.y],
    [11, 5, PAL.cp],
    [10, 11, '#fff'],
    [4, 11, PAL.y],
  ];
  for (const [x, y, c] of flowers) p(x, y, 2, 2, c);
});
export const FAIR_STALL = outlinedSprite(58, 48, (p) => {
  for (let i = 0; i < 8; i++) {
    p(1 + i * 7, 0, 7, 9, i % 2 ? '#f4ecd8' : PAL.o);
    p(2 + i * 7, 9, 5, 2, i % 2 ? '#d8ccb0' : '#c86a1a');
  }
  p(4, 11, 2, 37, '#7a5230');
  p(52, 11, 2, 37, '#7a5230');
  p(6, 11, 46, 17, '#3a2418');
  p(8, 20, 44, 2, '#8a5a30');
  for (let i = 0; i < 5; i++) {
    p(10 + i * 8, 14, 5, 6, '#e8a020');
    p(10 + i * 8, 14, 5, 1, '#fff0b0');
    p(11 + i * 8, 16, 3, 2, '#f8d870');
  }
  p(1, 28, 56, 4, '#b07a4a');
  p(1, 28, 56, 1, '#d8a468');
  p(3, 32, 52, 16, '#8a5a30');
  for (let i = 0; i < 7; i++) p(6 + i * 7, 32, 1, 16, '#6a4020');
  for (let i = 0; i < 4; i++) {
    p(5 + i * 5, 24, 4, 4, i % 2 ? PAL.r : '#8ac040');
    p(6 + i * 5, 23, 1, 1, '#5a3a20');
  }
  for (const x of [28, 40]) {
    p(x, 21, 11, 7, PAL.o);
    p(x + 1, 20, 9, 8, PAL.o);
    p(x + 3, 20, 1, 8, '#c86a1a');
    p(x + 7, 20, 1, 8, '#c86a1a');
    p(x + 5, 18, 2, 2, '#4a7a2a');
  }
});
export const PUMPKIN = outlinedSprite(16, 13, (p) => {
  p(1, 4, 14, 8, PAL.o);
  p(3, 3, 10, 10, PAL.o);
  p(5, 3, 1, 10, '#c86a1a');
  p(10, 3, 1, 10, '#c86a1a');
  p(7, 0, 2, 3, '#4a7a2a');
  p(3, 5, 1, 4, '#ffc070');
});
export const ICE_FLOES = [22, 30, 16, 26].map((w, i) =>
  makeSprite(w, 8, (p) => {
    p(2, 0, w - 5, 1, '#ffffff');
    p(0, 1, w - 1, 2, '#eef6ff');
    p(1, 3, w - 2, 1, '#c4dcf0');
    p(2, 4, w - 4, 2, '#8ab4d4');
    p(4, 6, w - 9, 1, '#5a8ab4');
    p(4 + i * 3, 1, 3, 1, '#c4dcf0');
  }),
);
