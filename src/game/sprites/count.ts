import { PAL } from '@/game/core/palette';
import { mirroredSprite } from '@/game/core/pixels';
import type { Flag } from '@/game/types';

/* ---------- босс: призрак графа ---------- */
function countSprite(o: { a?: Flag; h?: Flag; f?: Flag }) {
  return mirroredSprite(26, 34, (p) => {
    const w = o.h ? '#ffd8d8' : '#e8f0ff',
      b = o.h ? '#d88aa0' : '#7a90d8',
      d = o.h ? '#a85a7a' : '#4a5aa8',
      g = '#f2d47a';
    p(7, 0, 12, 3, w);
    p(5, 2, 16, 4, w);
    p(4, 5, 4, 8, w);
    p(18, 5, 4, 8, w);
    p(4, 7, 4, 1, '#b8c4e8');
    p(18, 7, 4, 1, '#b8c4e8');
    p(4, 10, 4, 1, '#b8c4e8');
    p(18, 10, 4, 1, '#b8c4e8');
    p(8, 4, 10, 9, '#c8d8f8');
    p(10, 7, 2, o.a ? 1 : 2, PAL.k);
    p(15, 7, 2, o.a ? 1 : 2, PAL.k);
    if (o.a) {
      p(9, 5, 3, 1, PAL.k);
      p(15, 5, 3, 1, PAL.k);
    }
    p(14, 6, 4, 1, g);
    p(14, 9, 4, 1, g);
    p(18, 7, 1, 6, g);
    p(9, 10, 4, 1, '#5a6aa8');
    p(14, 10, 3, 1, '#5a6aa8');
    if (o.a || o.h) p(11, 11, 4, 2, PAL.k);
    else p(12, 12, 3, 1, '#5a6aa8');
    p(6, 13, 14, 11, b);
    p(11, 13, 4, 6, w);
    p(12, 14, 2, 1, '#b8c4e8');
    p(12, 16, 2, 1, '#b8c4e8');
    p(4, 13, 5, 2, g);
    p(17, 13, 5, 2, g);
    p(7, 15, 2, 1, g);
    for (let i = 0; i < 6; i++) p(8 + i * 2, 20 - i, 2, 2, '#d83a5a');
    if (o.a) {
      p(1, 9, 3, 7, b);
      p(22, 9, 3, 7, b);
      p(1, 7, 3, 2, w);
      p(22, 7, 3, 2, w);
    } else {
      p(3, 15, 3, 7, b);
      p(20, 15, 3, 7, b);
      p(3, 22, 3, 2, w);
      p(20, 22, 3, 2, w);
    }
    for (let i = 0; i < 4; i++) {
      const l = o.f ? [5, 8, 6, 9][i] : [8, 5, 9, 6][i];
      p(6 + i * 4 - (i > 1 ? 1 : 0), 24, 3, l, i % 2 ? b : d);
    }
  });
}
export const COUNT = {
  fl: [countSprite({}), countSprite({ f: 1 })],
  an: countSprite({ a: 1 }),
  hu: countSprite({ h: 1 }),
};
