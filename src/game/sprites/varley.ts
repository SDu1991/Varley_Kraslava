import { PAL } from '@/game/core/palette';
import { makeSprite, mirroredSprite, recolor, withFlip } from '@/game/core/pixels';
import type { Flag, Sprite } from '@/game/types';

/* ---------- Варлей ---------- */
interface Pose {
  /** нога в беге 0–3, 'j' в прыжке, 'f' в падении */
  leg?: number | 'j' | 'f';
  br?: Flag;
  atk?: Flag;
  hurt?: Flag;
}
function varleySprite(o: Pose) {
  return mirroredSprite(18, 22, (p) => {
    const b = o.br ? 1 : 0;
    if (!o.atk) {
      p(1, 10 + b, 4, 6, PAL.gu);
      p(1, 12 + b, 4, 1, PAL.gd);
      p(2, 14 + b, 2, 1, '#3a1a08');
      p(3, 3 + b, 1, 8, '#5a3a1a');
      p(2, 2 + b, 2, 2, '#2a1a0a');
    }
    const L = (x: number, y: number, w: number, h: number, c: string) => p(x, y, w, h, c);
    if (o.leg === 'j') {
      L(5, 17, 3, 2, PAL.jd);
      L(9, 16, 3, 3, PAL.jn);
      L(3, 19, 4, 2, PAL.w);
      L(10, 18, 4, 2, PAL.w);
    } else if (o.leg === 'f') {
      L(5, 18, 3, 2, PAL.jd);
      L(9, 18, 3, 2, PAL.jn);
      L(4, 20, 4, 2, PAL.w);
      L(10, 20, 4, 2, PAL.w);
    } else if (o.leg === 0) {
      L(4, 18, 3, 2, PAL.jd);
      L(10, 18, 3, 2, PAL.jn);
      L(2, 19, 4, 2, PAL.w);
      L(11, 20, 4, 2, PAL.w);
      L(2, 20, 4, 1, PAL.gr);
    } else if (o.leg === 1 || o.leg === 3) {
      L(6, 18, 4, 3, PAL.jn);
      L(6, 20, 5, 2, PAL.w);
      L(6, 21, 5, 1, PAL.gr);
    } else if (o.leg === 2) {
      L(4, 18, 3, 2, PAL.jn);
      L(10, 18, 3, 2, PAL.jd);
      L(3, 20, 4, 2, PAL.w);
      L(11, 19, 4, 2, PAL.w);
      L(3, 21, 4, 1, PAL.gr);
    } else {
      L(5, 18, 3, 2, PAL.jn);
      L(9, 18, 3, 2, PAL.jn);
      L(4, 20, 4, 2, PAL.w);
      L(9, 20, 4, 2, PAL.w);
      L(4, 21, 4, 1, PAL.gr);
      L(9, 21, 4, 1, PAL.gr);
    }
    p(4, 10 + b, 9, 7, PAL.ja);
    p(8, 11 + b, 1, 6, PAL.jh);
    p(5, 11 + b, 1, 4, PAL.jh);
    p(7, 10 + b, 3, 1, '#d8d0c0');
    for (let i = 0; i < 5; i++) p(5 + i, 11 + b + i, 1, 1, '#7a2a2a');
    p(4, 17, 9, 1, PAL.k);
    p(8, 17, 1, 1, PAL.y);
    p(3, 3 + b, 3, 9, PAL.hr);
    p(2, 6 + b, 2, 6, PAL.hr);
    p(3, 11 + b, 2, 2, PAL.hd);
    p(5, 3 + b, 7, 6, PAL.sk);
    p(12, 5 + b, 1, 2, PAL.sk);
    p(5, 3 + b, 1, 6, PAL.sd);
    if (o.hurt) {
      p(6, 5 + b, 2, 2, PAL.k);
      p(9, 5 + b, 2, 2, PAL.k);
      p(7, 6 + b, 1, 1, PAL.w);
      p(10, 6 + b, 1, 1, PAL.w);
    } else {
      p(6, 5 + b, 6, 1, PAL.k);
      p(6, 6 + b, 2, 1, PAL.k);
      p(9, 6 + b, 3, 1, PAL.k);
      p(7, 5 + b, 1, 1, '#7aa8ff');
      p(10, 5 + b, 1, 1, '#7aa8ff');
    }
    p(5, 8 + b, 7, 2, PAL.hd);
    p(6, 10 + b, 5, 1, PAL.hd);
    p(9, 8 + b, 2, 1, o.hurt ? '#e8e0d0' : '#2a1608');
    p(4, 1 + b, 8, 1, PAL.cp);
    p(3, 2 + b, 9, 2, PAL.cp);
    p(11, 3 + b, 4, 1, PAL.cd);
    p(5, 1 + b, 3, 1, '#5a8af0');
    p(7, 2 + b, 2, 1, PAL.w);
    if (o.atk) {
      p(10, 11 + b, 5, 2, PAL.ja);
      p(15, 11 + b, 2, 2, PAL.sk);
      p(11, 13 + b, 6, 4, PAL.gu);
      p(12, 14 + b, 2, 2, '#3a1a08');
      p(11, 13 + b, 6, 1, '#d88a4a');
      p(16, 8 + b, 1, 6, '#5a3a1a');
      p(15, 7 + b, 2, 2, '#2a1a0a');
    } else {
      const sw = o.leg === 0 ? -1 : o.leg === 2 ? 1 : 0;
      p(10 + sw, 11 + b, 2, 5, PAL.ja);
      p(10 + sw, 16 + b, 2, 1, PAL.sk);
    }
  });
}
function crouchSprite() {
  const src = varleySprite({});
  return withFlip(
    makeSprite(18, 16, (p, g) => {
      g.drawImage(src, 0, 0, 18, 13, 0, 0, 18, 13);
      g.drawImage(src, 0, 14, 18, 4, 0, 11, 18, 2);
      p(3, 13, 5, 2, PAL.jn);
      p(9, 13, 5, 2, PAL.jn);
      p(2, 14, 6, 2, PAL.w);
      p(9, 14, 6, 2, PAL.w);
      p(2, 15, 6, 1, PAL.gr);
      p(9, 15, 6, 1, PAL.gr);
      p(1, 13, 1, 3, PAL.k);
      p(15, 13, 1, 3, PAL.k);
    }),
  );
}
const SUPERMAP = {
  '#1c1c24': '#c8306a',
  '#3a3a4c': '#f070a0',
  '#3a5a8a': '#3aa84a',
  '#2a4066': '#2a7a3a',
  '#2a5ad8': '#f2c14e',
  '#1a3a9a': '#c08a20',
  '#5a8af0': '#fff0a0',
  '#7a2a2a': '#2a2a2a',
};
export const VARLEY_NORMAL = {
  crouch: crouchSprite(),
  idle: [varleySprite({}), varleySprite({ br: 1 })],
  run: [0, 1, 2, 3].map((l) => varleySprite({ leg: l })),
  jump: varleySprite({ leg: 'j' }),
  fall: varleySprite({ leg: 'f' }),
  atk: varleySprite({ atk: 1 }),
  atkJ: varleySprite({ atk: 1, leg: 'j' }),
  hurt: varleySprite({ leg: 'f', hurt: 1 }),
};
type VarleySet = typeof VARLEY_NORMAL;
export const VARLEY = VARLEY_NORMAL;
/** Варлей в раже: та же фигура в других цветах. */
const inRage = (c: Sprite) => withFlip(recolor(c, SUPERMAP));
export const VARLEY_SUPER: VarleySet = {
  crouch: inRage(VARLEY_NORMAL.crouch),
  idle: VARLEY_NORMAL.idle.map(inRage),
  run: VARLEY_NORMAL.run.map(inRage),
  jump: inRage(VARLEY_NORMAL.jump),
  fall: inRage(VARLEY_NORMAL.fall),
  atk: inRage(VARLEY_NORMAL.atk),
  atkJ: inRage(VARLEY_NORMAL.atkJ),
  hurt: inRage(VARLEY_NORMAL.hurt),
};
