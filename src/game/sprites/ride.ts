import { PAL } from '@/game/core/palette';
import { makeSprite, outlineSprite } from '@/game/core/pixels';
import type { Flag, ObstacleKind, Sprite } from '@/game/types';

/* ---------- бонус: Петрович на колёсах ---------- */
export const SLED = outlineSprite(
  makeSprite(46, 21, (p) => {
    p(0, 0, 44, 15, '#e8e8e0');
    p(0, 0, 44, 2, '#ffffff');
    p(0, 13, 44, 2, '#a8a8a0');
    p(15, 0, 1, 15, '#a8a8a0');
    p(4, 2, 8, 2, '#a8a8a0');
    p(18, 2, 9, 2, '#a8a8a0');
    p(3, 7, 7, 3, '#c8c8c0');
    p(4, 8, 5, 1, PAL.r);
    p(30, 4, 4, 4, PAL.k);
    p(37, 4, 4, 4, PAL.k);
    p(32, 5, 1, 1, PAL.w);
    p(39, 5, 1, 1, PAL.w);
    p(31, 10, 10, 2, PAL.k);
    p(33, 11, 6, 1, '#d85a5a');
    p(4, 15, 8, 1, '#5a5a66');
    p(32, 15, 8, 1, '#5a5a66');
  }),
);
export const RIDE_OBSTACLES: Record<ObstacleKind, Sprite> = {
  cone: outlineSprite(
    makeSprite(16, 18, (p) => {
      p(6, 0, 4, 4, '#ff6a1a');
      p(5, 4, 6, 4, PAL.w);
      p(4, 8, 8, 3, '#ff6a1a');
      p(3, 11, 10, 3, PAL.w);
      p(0, 14, 16, 4, '#ff6a1a');
      p(0, 14, 16, 1, '#ffa05a');
    }),
  ),
  bin: outlineSprite(
    makeSprite(18, 21, (p) => {
      p(6, 0, 6, 2, '#7a1018');
      p(0, 2, 18, 4, '#ff4a4a');
      p(0, 2, 18, 1, '#ff9a8a');
      p(1, 6, 16, 15, '#d8202c');
      p(1, 6, 2, 15, '#ff5a5a');
      p(15, 6, 2, 15, '#9a1420');
      p(1, 10, 16, 5, '#ffe14a');
      for (let i = 0; i < 4; i++) p(2 + i * 4, 10, 2, 5, PAL.k);
    }),
  ),
  crate: outlineSprite(
    makeSprite(20, 19, (p) => {
      p(0, 0, 20, 19, '#ffc21a');
      p(0, 0, 20, 2, '#ffe88a');
      p(0, 17, 20, 2, '#b87800');
      p(0, 0, 2, 19, '#ffe88a');
      p(18, 0, 2, 19, '#b87800');
      for (let i = 0; i < 12; i++) {
        p(3 + i, 4 + i, 3, 1, PAL.k);
        p(14 - i, 4 + i, 3, 1, PAL.k);
      }
    }),
  ),
  wash: outlineSprite(
    makeSprite(40, 28, (p) => {
      p(0, 0, 40, 2, PAL.w);
      p(2, 1, 14, 15, '#e8203a');
      p(2, 16, 6, 11, '#e8203a');
      p(10, 16, 6, 11, '#e8203a');
      p(2, 1, 14, 2, '#a01024');
      for (const [x, y] of [
        [4, 5],
        [9, 5],
        [13, 8],
        [6, 9],
        [10, 12],
        [4, 14],
        [4, 19],
        [12, 19],
        [5, 24],
        [13, 24],
      ])
        p(x, y, 2, 2, PAL.w);
      p(20, 1, 17, 26, '#ffd21a');
      p(20, 1, 17, 2, '#c89000');
      for (let i = 0; i < 4; i++) p(20, 6 + i * 6, 17, 2, '#e8203a');
    }),
  ),
};
const glow = (im: Sprite) =>
  outlineSprite(
    makeSprite(im.width + 2, im.height + 2, (_, g) => g.drawImage(im, 1, 1)),
    '#fff6b0',
  );
/** Те же препятствия со светлой каймой, чтобы их было видно издалека. */
export const RIDE_OBSTACLES_GLOW: Record<ObstacleKind, Sprite> = {
  cone: glow(RIDE_OBSTACLES.cone),
  bin: glow(RIDE_OBSTACLES.bin),
  crate: glow(RIDE_OBSTACLES.crate),
  wash: glow(RIDE_OBSTACLES.wash),
};
const hint = (u: Flag) =>
  outlineSprite(
    makeSprite(15, 15, (p) => {
      p(1, 1, 13, 13, '#fff6b0');
      p(2, 2, 11, 11, '#ffd21a');
      for (let i = 0; i < 4; i++) p(7 - i, u ? 4 + i : 10 - i, 1 + i * 2, 1, PAL.k);
      p(6, u ? 8 : 3, 3, 4, PAL.k);
    }),
  );
export const HINTU = hint(1);
export const HINTD = hint(0);
