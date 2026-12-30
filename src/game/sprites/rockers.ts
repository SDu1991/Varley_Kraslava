import { PAL } from '@/game/core/palette';
import { makeSprite, mirroredSprite, outlinedSprite } from '@/game/core/pixels';
import type { Flag } from '@/game/types';

interface RockerLook {
  /** волосы, куртка, футболка */
  h: string;
  j: string;
  t: string;
  s: 'long' | 'punk' | 'beard';
  sad?: Flag;
}
const rocker = (o: RockerLook) =>
  mirroredSprite(18, 26, (p) => {
    const h = o.h,
      j = o.j;
    p(5, 20, 3, 4, '#2a3a5a');
    p(10, 20, 3, 4, '#2a3a5a');
    p(4, 23, 4, 2, PAL.gr);
    p(10, 23, 4, 2, PAL.gr);
    p(4, 12, 10, 8, j);
    p(8, 12, 2, 8, o.t);
    p(4, 12, 1, 8, '#ffffff30');
    p(3, 13, 2, 6, j);
    p(13, 13, 2, 6, j);
    p(3, 19, 2, 1, PAL.sk);
    p(13, 19, 2, 1, PAL.sk);
    p(5, 14, 1, 1, PAL.y);
    p(12, 14, 1, 1, PAL.y);
    p(5, 5, 8, 7, PAL.sk);
    p(7, 7, 1, 1, PAL.k);
    p(10, 7, 1, 1, PAL.k);
    if (o.s === 'long') {
      p(4, 3, 10, 3, h);
      p(3, 4, 2, 11, h);
      p(13, 4, 2, 11, h);
    }
    if (o.s === 'punk') {
      p(8, 0, 2, 5, h);
      p(7, 1, 4, 4, h);
      p(5, 4, 1, 2, '#5a5a66');
      p(12, 4, 1, 2, '#5a5a66');
    }
    if (o.s === 'beard') {
      p(5, 4, 8, 2, PAL.r);
      p(12, 5, 3, 1, PAL.r);
      p(5, 9, 8, 4, h);
      p(6, 13, 6, 1, h);
    }
    p(8, 10, 3, 1, o.sad ? PAL.k : PAL.rd);
    if (o.sad) {
      p(7, 11, 1, 1, PAL.k);
      p(11, 11, 1, 1, PAL.k);
    }
  });
const ROCKER_LOOKS: RockerLook[] = [
  { h: '#d8b050', j: '#1c1c24', t: '#c83a3a', s: 'long' },
  { h: '#5ac83a', j: '#4a2a5a', t: '#f4f0e8', s: 'punk' },
  { h: '#8a4a2a', j: '#3a3a4c', t: '#2a5ad8', s: 'beard' },
];
export const ROCKERS = ROCKER_LOOKS.map(rocker);
export const SAD_ROCKERS = ROCKER_LOOKS.map((o) => rocker(Object.assign({ sad: 1 }, o)));
export const FANS = [0, 1, 2, 3, 4].map((v) =>
  [0, 1].map((u) =>
    makeSprite(16, 24, (p) => {
      const c = ['#3a2a5e', '#4a2440', '#26385e', '#4a3428', '#2a4a40'][v],
        h = ['#8a74d0', '#d06a90', '#6a9ae0', '#d09a5a', '#6ac09a'][v];
      if (u) {
        p(1, 0, 2, 12, c);
        p(13, 1, 2, 11, c);
        p(1, 0, 2, 1, h);
        p(13, 1, 2, 1, h);
      }
      const q = ['#d8b050', '#5ac83a', '#7a4a2a', '#2a5ad8', '#9a9ab0'][v],
        q2 = ['#f0d080', '#9aea6a', '#a87040', '#5a8af0', '#d0d0e0'][v];
      p(1, 14, 14, 10, c);
      p(2, 13, 12, 1, h);
      p(4, 6, 8, 8, q);
      p(5, 5, 6, 1, q2);
      p(5, 13, 6, 1, '#c98a62');
      if (v === 0) {
        p(3, 6, 10, 11, q);
        p(3, 6, 1, 8, q2);
      }
      if (v === 1) {
        p(4, 6, 8, 6, '#e0a87a');
        p(7, 1, 2, 11, q);
        p(7, 1, 1, 10, q2);
      }
      if (v === 2) p(3, 10, 10, 5, q);
      if (v === 3) {
        p(3, 3, 10, 4, q);
        p(4, 3, 8, 1, q2);
        p(4, 7, 8, 5, '#5a3a20');
      }
      if (v === 4) {
        p(6, 2, 4, 3, q);
        p(6, 2, 4, 1, q2);
      }
    }),
  ),
);
export const DRUM_KIT = outlinedSprite(46, 30, (p) => {
  p(12, 8, 22, 20, '#d83a3a');
  p(14, 10, 18, 16, '#f4ecd8');
  p(20, 15, 6, 6, PAL.k);
  p(1, 10, 11, 9, '#b02a2a');
  p(1, 10, 11, 2, '#f4ecd8');
  p(34, 10, 11, 9, '#b02a2a');
  p(34, 10, 11, 2, '#f4ecd8');
  p(0, 2, 13, 2, PAL.y);
  p(6, 4, 1, 24, '#8a8aa0');
  p(33, 1, 13, 2, PAL.y);
  p(39, 3, 1, 25, '#8a8aa0');
});
export const STAGE_AMP = outlinedSprite(26, 38, (p) => {
  p(0, 0, 26, 38, '#1c1c24');
  p(1, 1, 24, 5, '#3a3a4c');
  for (let i = 0; i < 5; i++) p(3 + i * 4, 3, 2, 1, i === 1 ? PAL.r : PAL.y);
  for (const y of [8, 23]) {
    p(3, y, 20, 13, '#2a2a36');
    p(6, y + 1, 14, 11, '#0d0b14');
    p(9, y + 3, 8, 7, '#3a3a4c');
    p(12, y + 5, 2, 3, '#8a8aa0');
  }
});
