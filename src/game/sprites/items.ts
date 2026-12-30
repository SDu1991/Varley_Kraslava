import { PAL } from '@/game/core/palette';
import { flipSprite, makeSprite, outlineSprite, recolor, withFlip } from '@/game/core/pixels';

export const BEER = withFlip(
  outlineSprite(
    makeSprite(7, 15, (p) => {
      p(2, 0, 3, 2, PAL.y);
      p(2, 2, 3, 3, '#3a6a2a');
      p(1, 5, 5, 9, '#5a8a2a');
      p(1, 7, 5, 4, '#e8dcc0');
      p(2, 8, 3, 1, PAL.r);
      p(2, 9, 3, 1, '#3a2a1a');
      p(2, 5, 1, 4, '#9ad06a');
      p(1, 14, 5, 1, '#2a4a1a');
    }),
  ),
);
export const SOCK = outlineSprite(
  makeSprite(8, 10, (p) => {
    p(2, 0, 4, 6, '#e8e4dc');
    p(2, 5, 6, 4, '#e8e4dc');
    p(2, 1, 4, 1, PAL.r);
    p(2, 3, 4, 1, PAL.r);
    p(5, 7, 3, 2, '#a8a098');
  }),
);
export const ACORN = outlineSprite(
  makeSprite(5, 6, (p) => {
    p(0, 0, 5, 2, '#6a4a2a');
    p(1, 2, 3, 3, '#c8963a');
    p(2, 5, 1, 1, '#c8963a');
  }),
);
export const SPRAT = withFlip(
  outlineSprite(
    makeSprite(10, 7, (p) => {
      p(0, 1, 10, 5, PAL.y);
      p(1, 0, 8, 1, PAL.yd);
      p(1, 6, 8, 1, PAL.yd);
      p(1, 2, 8, 1, '#fff0a0');
      p(3, 3, 4, 1, PAL.yd);
      p(2, 4, 6, 1, '#c87a2a');
    }),
  ),
);
export const KEFIR = withFlip(
  outlineSprite(
    makeSprite(7, 13, (p) => {
      p(2, 0, 3, 2, '#3a9a5a');
      p(1, 2, 5, 10, PAL.w);
      p(1, 5, 5, 4, '#3a7ad0');
      p(2, 6, 3, 1, PAL.w);
      p(1, 12, 5, 1, '#c8c0b0');
      p(2, 3, 1, 2, '#ffffff');
    }),
  ),
);
export const HEART = makeSprite(9, 8, (p) => {
  p(1, 0, 3, 1, PAL.k);
  p(5, 0, 3, 1, PAL.k);
  p(0, 1, 9, 4, PAL.k);
  p(1, 5, 7, 1, PAL.k);
  p(2, 6, 5, 1, PAL.k);
  p(4, 7, 1, 1, PAL.k);
  p(1, 1, 3, 1, PAL.r);
  p(5, 1, 3, 1, PAL.r);
  p(1, 2, 7, 3, PAL.r);
  p(2, 5, 5, 1, PAL.r);
  p(3, 6, 3, 1, PAL.r);
  p(2, 1, 1, 1, '#ffa0a0');
});
export const HEART_EMPTY = makeSprite(9, 8, (p) => {
  p(1, 0, 3, 1, PAL.k);
  p(5, 0, 3, 1, PAL.k);
  p(0, 1, 9, 4, PAL.k);
  p(1, 5, 7, 1, PAL.k);
  p(2, 6, 5, 1, PAL.k);
  p(4, 7, 1, 1, PAL.k);
  p(1, 1, 3, 1, '#3a2d5e');
  p(5, 1, 3, 1, '#3a2d5e');
  p(1, 2, 7, 3, '#3a2d5e');
  p(2, 5, 5, 1, '#3a2d5e');
  p(3, 6, 3, 1, '#3a2d5e');
});
export const NOTE_GOLD = outlineSprite(
  makeSprite(7, 9, (p) => {
    p(4, 0, 1, 6, PAL.y);
    p(4, 0, 3, 1, PAL.y);
    p(6, 1, 1, 2, PAL.y);
    p(1, 5, 4, 3, PAL.y);
    p(2, 5, 1, 1, '#fff6c0');
  }),
);
export const DROP = outlineSprite(
  makeSprite(5, 6, (p) => {
    p(2, 0, 1, 1, PAL.c);
    p(1, 1, 3, 4, PAL.c);
    p(1, 1, 1, 2, '#e8f8ff');
  }),
);
export const POOP = outlineSprite(
  makeSprite(4, 4, (p) => {
    p(0, 1, 4, 3, PAL.w);
    p(1, 0, 2, 1, PAL.w);
    p(1, 2, 1, 1, '#c8c8c8');
  }),
);
export const FUSE = [0, 1].map((f) =>
  outlineSprite(
    makeSprite(6, 8, (p) => {
      if (f) {
        p(0, 1, 8, 4, '#e8e4dc');
      } else {
        p(1, 0, 4, 7, '#e8e4dc');
        p(1, 7, 4, 1, '#8a8a8a');
        p(2, 1, 2, 1, PAL.r);
      }
    }),
  ),
);
export const JAW = outlineSprite(
  makeSprite(11, 8, (p) => {
    p(0, 0, 11, 3, '#e86a8a');
    p(0, 5, 11, 3, '#e86a8a');
    for (let i = 0; i < 5; i++) {
      p(1 + i * 2, 2, 1, 2, PAL.w);
      p(1 + i * 2, 4, 1, 2, PAL.w);
    }
  }),
);
export const PLATE = [0, 1].map((f) =>
  outlineSprite(
    makeSprite(9, 9, (p) => {
      if (f) {
        p(0, 3, 9, 3, '#f4f0e8');
        p(2, 4, 5, 1, '#5a7ad8');
      } else {
        p(2, 0, 5, 9, '#f4f0e8');
        p(0, 2, 9, 5, '#f4f0e8');
        p(2, 2, 5, 5, '#5a7ad8');
        p(3, 3, 3, 3, '#f4f0e8');
      }
    }),
  ),
);
export const LAMP = outlineSprite(
  makeSprite(26, 18, (p) => {
    const g = '#f2c14e';
    p(12, 0, 2, 6, g);
    p(3, 8, 20, 2, g);
    p(8, 10, 10, 3, '#c08a20');
    p(11, 13, 4, 3, g);
    [1, 7, 17, 23].forEach((x) => {
      p(x, 4, 2, 4, PAL.w);
      p(x, 2, 2, 2, '#ffb040');
      p(x, 3, 1, 1, '#fff6d0');
    });
    p(5, 10, 1, 3, '#b0e0ff');
    p(20, 10, 1, 3, '#b0e0ff');
  }),
);
/* ---------- киоск Зины ---------- */
export const NOTE_BLUE = recolor(NOTE_GOLD, { '#f2c14e': '#7ad0ff' });
export const ZINA = outlineSprite(
  makeSprite(12, 16, (p) => {
    p(2, 0, 8, 4, '#c8502a');
    p(1, 2, 10, 6, '#c8502a');
    p(3, 4, 6, 6, PAL.sk);
    p(4, 5, 1, 1, '#2a5a9a');
    p(7, 5, 1, 1, '#2a5a9a');
    p(3, 4, 2, 1, '#5ab0d0');
    p(7, 4, 2, 1, '#5ab0d0');
    p(4, 8, 4, 1, PAL.r);
    p(1, 10, 10, 6, PAL.w);
    p(5, 10, 2, 6, '#e86a8a');
  }),
);
export const STRING_ICON = outlineSprite(
  makeSprite(13, 13, (p) => {
    const c = '#c8d4e0',
      d = '#8a98a8';
    p(4, 1, 5, 1, c);
    p(2, 2, 2, 2, c);
    p(9, 2, 2, 2, c);
    p(1, 4, 1, 5, c);
    p(11, 4, 1, 5, d);
    p(2, 9, 2, 2, d);
    p(9, 9, 2, 2, d);
    p(4, 11, 5, 1, d);
    p(4, 4, 5, 1, d);
    p(4, 8, 5, 1, c);
    p(3, 5, 1, 3, c);
    p(9, 5, 1, 3, d);
    p(10, 0, 1, 3, PAL.y);
  }),
);
export const MEGAPHONE = (() => {
  const m = outlineSprite(
    makeSprite(15, 13, (p) => {
      p(0, 4, 3, 4, '#3a3a4c');
      p(3, 3, 3, 6, PAL.w);
      p(6, 2, 3, 8, PAL.r);
      p(9, 1, 3, 10, PAL.w);
      p(12, 0, 2, 12, PAL.r);
      p(3, 9, 3, 3, '#3a3a4c');
      p(6, 3, 6, 1, '#ffffff60');
    }),
  );
  m.f = flipSprite(m);
  return m;
})();
export const PHARMACIST = outlineSprite(
  makeSprite(12, 16, (p) => {
    p(2, 0, 8, 3, '#8a5a3a');
    p(1, 2, 10, 4, '#8a5a3a');
    p(3, 0, 6, 2, PAL.w);
    p(5, 0, 2, 2, '#2aa04a');
    p(3, 4, 6, 5, PAL.sk);
    p(3, 5, 3, 2, '#2a3a4a');
    p(6, 5, 3, 2, '#2a3a4a');
    p(4, 5, 1, 1, '#bfe8ff');
    p(7, 5, 1, 1, '#bfe8ff');
    p(5, 8, 2, 1, '#c84a5a');
    p(1, 10, 10, 6, PAL.w);
    p(5, 10, 2, 2, '#7ac0a0');
    p(8, 12, 2, 1, '#2aa04a');
  }),
);
export const FIRST_AID = outlineSprite(
  makeSprite(13, 10, (p) => {
    p(4, 0, 5, 2, '#8a8a96');
    p(0, 2, 13, 8, PAL.w);
    p(0, 9, 13, 1, '#c8c8d4');
    p(5, 3, 3, 6, '#2aa04a');
    p(3, 5, 7, 2, '#2aa04a');
  }),
);
export const FISH_OIL = outlineSprite(
  makeSprite(7, 13, (p) => {
    p(2, 0, 3, 2, '#6a4a2a');
    p(1, 2, 5, 11, '#f2c14e');
    p(1, 2, 1, 11, '#ffe28a');
    p(1, 6, 5, 4, PAL.w);
    p(2, 7, 3, 2, '#3a7ad0');
  }),
);
export const VITAMIN = outlineSprite(
  makeSprite(11, 11, (p) => {
    p(2, 0, 7, 11, '#f08a2a');
    p(0, 2, 11, 7, '#f08a2a');
    p(1, 1, 9, 9, '#f08a2a');
    p(3, 2, 2, 2, '#ffd08a');
    p(5, 2, 1, 7, '#ffb45a');
    p(2, 5, 7, 1, '#ffb45a');
  }),
);
export const TONOMETER = outlineSprite(
  makeSprite(13, 11, (p) => {
    p(0, 3, 6, 6, '#3a5a8a');
    p(1, 4, 4, 2, '#5a7aaa');
    p(6, 5, 2, 1, '#2a2a34');
    p(8, 1, 5, 5, PAL.w);
    p(10, 2, 1, 2, PAL.r);
    p(8, 7, 4, 4, '#5a5a6a');
  }),
);
