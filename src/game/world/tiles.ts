import { seededRandom } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { makeSprite } from '@/game/core/pixels';
import { GRASS_RAMP } from '@/game/sprites/town';
import type { Sprite, Theme } from '@/game/types';

/* ---------- тайлы ---------- */
export const THEMES = {
  augu: {
    top: '#5a9a3a',
    top2: '#7ac05a',
    fill: '#6a4a30',
    sp: '#5a3a22',
    sky: ['#26305e', '#34407a', '#56508a', '#8a608a', '#c8807a', '#eaa870', '#f4c888'],
    stars: 1,
  },
  park: {
    top: '#cdb98c',
    top2: '#e8d8b0',
    fill: '#5a4630',
    sp: '#4a3824',
    sky: ['#2c3c70', '#3c4c84', '#5c5c94', '#8c6c94', '#c88c84', '#eab27a', '#f6cc8c'],
    stars: 0,
  },
  street: {
    top: '#8a8692',
    top2: '#b4b0bc',
    fill: '#4a3e3a',
    sp: '#3a302c',
    sky: ['#24204a', '#33295e', '#55387a', '#8a4a7e', '#c8607a', '#ec8a6a', '#f6b070'],
    stars: 1,
  },
  yard: {
    top: '#4a8a3a',
    top2: '#6ab04a',
    fill: '#6a4a30',
    sp: '#5a3a22',
    sky: ['#1e1640', '#2c1d55', '#4a2766', '#7a3470', '#b44a6a', '#e8785a', '#f2a860'],
    stars: 1,
  },
  stair: { top: '#a8a0a0', top2: '#c8c0b8', fill: '#6a6a72', sp: '#5a5a62', sky: null },
  river: {
    top: '#c8b070',
    top2: '#e0cc90',
    fill: '#7a5a3a',
    sp: '#6a4a2a',
    sky: ['#1a2350', '#24336a', '#36508a', '#5a70a0', '#a07a90', '#e09070', '#f4b878'],
    stars: 1,
  },
  garden: {
    top: '#c8b48a',
    top2: '#e2d2a8',
    fill: '#5a4630',
    sp: '#4a3824',
    sky: ['#2c3c70', '#3c4c84', '#5c5c94', '#8c6c94', '#c88c84', '#eab27a', '#f6cc8c'],
    stars: 0,
  },
  town: { top: '#5e5e68', top2: '#9a9aa2', fill: '#2c6426', sp: '#1c4420', sky: null },
  hall: { top: '#c08a4a', top2: '#e8b878', fill: '#6a3e1e', sp: '#5a3216', sky: null },
  boss: { top: '#a86a3a', top2: '#c88a4a', fill: '#7a4a2a', sp: '#6a3a1a', sky: null },
};
export interface TileSet {
  top: Sprite;
  fill: Sprite;
  brick: Sprite;
  plank: Sprite;
  jar: Sprite;
  used: Sprite;
  glass: Sprite;
  spring: Sprite;
  slip: Sprite;
  water: Sprite[];
  ladder: Sprite;
  hedge: Sprite;
  /** клумбы и газон в городке */
  fills?: Sprite[];
  fill2?: Sprite;
}
export const tiles = {} as Record<Theme, TileSet>;
function buildTiles(th: Theme) {
  const t = THEMES[th];
  const top = makeSprite(16, 16, (p) => {
    p(0, 0, 16, 16, t.fill);
    for (let i = 0; i < 9; i++) p((i * 7 + 3) % 15, 5 + ((i * 5) % 10), 2, 1, t.sp);
    p(0, 0, 16, 4, t.top);
    p(0, 0, 16, 1, t.top2);
    if (th === 'yard') for (let i = 0; i < 5; i++) p(i * 3 + 1, 4, 1, 1 + (i % 2), t.top);
    if (th === 'stair') {
      p(0, 0, 16, 4, t.top);
      p(8, 0, 1, 4, t.sp);
      p(0, 4, 16, 1, '#4a4a52');
    }
    if (th === 'boss') {
      p(0, 4, 16, 1, '#5a3018');
      for (let i = 0; i < 4; i++) p(i * 4, 0, 1, 4, '#8a5a2a');
    }
    if (th === 'park') {
      p(0, 0, 16, 2, '#5a9a3a');
      p(0, 0, 16, 1, '#7ac05a');
      for (let i = 0; i < 6; i++) p((i * 5 + 2) % 15, 2 + (i % 3), 2, 1, '#a8946a');
    }
    if (th === 'garden') {
      p(0, 0, 16, 7, '#c8b48a');
      p(0, 0, 16, 1, '#e2d2a8');
      for (let i = 0; i < 10; i++)
        p((i * 7 + 1) % 15, 1 + ((i * 3) % 5), 1 + (i % 2), 1, i % 3 ? '#a89670' : '#ece0c0');
      p(0, 7, 16, 1, '#8a7458');
      p(0, 8, 16, 1, '#6a5440');
    }
    if (th === 'street') {
      p(0, 0, 16, 6, '#5e5a66');
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 4; c++) {
          const sx = c * 4 + (r % 2) * 2;
          p(sx, r * 2, 3, 2, (r + c) % 3 ? '#9a96a2' : '#8a8692');
          p(sx, r * 2, 2, 1, '#c0bcc8');
        }
      p(0, 6, 16, 1, '#2e2622');
    }
  });
  const fill = makeSprite(16, 16, (p) => {
    p(0, 0, 16, 16, t.fill);
    for (let i = 0; i < 9; i++) p((i * 7 + 3) % 15, (i * 5 + 2) % 15, 2, 1, t.sp);
    if (th === 'boss') for (let y = 0; y < 16; y += 4) p(((y / 4) % 2) * 8, y, 8, 1, '#6a3a1a');
  });
  const brick = makeSprite(16, 16, (p) => {
    const b = th === 'stair' ? '#8a8a90' : th === 'boss' ? '#8a5a3a' : '#a84a3a',
      m = th === 'stair' ? '#5a5a62' : th === 'boss' ? '#5a3018' : '#6a2a1a';
    p(0, 0, 16, 16, m);
    for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) p(x * 8 + (y % 2) * 4 + 1, y * 4 + 1, 7, 3, b);
    p(1, 1, 6, 1, '#ffffff30');
  });
  const plank =
    th === 'street'
      ? makeSprite(16, 16, (p) => {
          p(0, 0, 16, 2, '#3a2a2a');
          for (let i = 0; i < 4; i++) {
            const c = i % 2 ? '#f4f0e8' : '#c83a3a';
            p(i * 4, 1, 4, 5, c);
            p(i * 4 + 1, 6, 2, 1, c);
          }
          p(0, 1, 16, 1, '#ff8a7a40');
          p(0, 0, 16, 1, '#5a4a4a');
        })
      : makeSprite(16, 16, (p) => {
          p(0, 0, 16, 5, '#8a5a2a');
          p(0, 0, 16, 1, '#c08a4a');
          p(0, 4, 16, 1, '#5a3a1a');
          p(3, 1, 1, 1, '#5a3a1a');
          p(12, 2, 1, 1, '#5a3a1a');
          p(1, 5, 2, 3, '#5a3a1a');
          p(13, 5, 2, 3, '#5a3a1a');
        });
  const jar = makeSprite(16, 16, (p) => {
    p(2, 0, 12, 3, '#c8c8c0');
    p(2, 2, 12, 1, '#8a8a80');
    p(1, 3, 14, 13, '#5aa0a0');
    p(2, 4, 12, 11, '#8ad0c8');
    p(3, 5, 2, 8, '#d0f4f0');
    p(6, 6, 4, 1, PAL.k);
    p(9, 7, 1, 2, PAL.k);
    p(7, 9, 2, 1, PAL.k);
    p(7, 11, 2, 2, PAL.k);
    p(1, 15, 14, 1, '#3a7070');
  });
  const used = makeSprite(16, 16, (p) => {
    p(2, 0, 12, 3, '#8a8a80');
    p(1, 3, 14, 13, '#3a5a5a');
    p(2, 4, 12, 11, '#4a7070');
    p(3, 5, 2, 8, '#6a9090');
    p(1, 15, 14, 1, '#2a4040');
  });
  const glass =
    th === 'park' || th === 'river'
      ? makeSprite(16, 16, (p) => {
          for (let i = 0; i < 5; i++) {
            const x = 1 + i * 3,
              hh = 7 + (i % 3) * 3;
            p(x + 1, 16 - hh, 1, hh, '#2f6a2a');
            for (let k = 0; k < hh; k += 3) {
              p(x, 16 - hh + k, 1, 2, '#4a9a3a');
              p(x + 2, 16 - hh + k + 1, 1, 2, '#4a9a3a');
            }
            p(x + 1, 16 - hh, 1, 1, '#9ad06a');
          }
          p(0, 15, 16, 1, '#2a4a1a');
        })
      : makeSprite(16, 16, (p) => {
          for (let i = 0; i < 5; i++) {
            const x = 1 + i * 3,
              c = i % 2 ? '#4a9a4a' : '#9a6a2a';
            p(x, 10 - (i % 3) * 3, 2, 6 + (i % 3) * 3, c);
            p(x, 10 - (i % 3) * 3, 1, 2, '#d0f0d0');
          }
          p(0, 15, 16, 1, '#3a3a3a');
        });
  const spring = makeSprite(16, 16, (p) => {
    p(0, 8, 16, 8, '#3a3a3a');
    for (let i = 0; i < 4; i++) p(2 + i * 3, 9, 1, 6, '#a8a8a8');
    p(0, 4, 16, 5, '#d83a5a');
    for (let i = 0; i < 4; i++) p(i * 4 + 1, 5, 2, 3, '#f4f0e8');
    p(0, 4, 16, 1, '#ff7a9a');
  });
  const slip = makeSprite(16, 16, (p) => {
    p(0, 0, 16, 16, t.fill);
    for (let i = 0; i < 9; i++) p((i * 7 + 3) % 15, 5 + ((i * 5) % 10), 2, 1, t.sp);
    p(0, 0, 16, 4, t.top);
    p(0, 0, 16, 3, '#f8f8f2');
    p(2, 3, 5, 2, '#f8f8f2');
    p(10, 3, 3, 3, '#f8f8f2');
    p(3, 0, 4, 1, '#ffffff');
  });
  const wc =
    th === 'river' ? ['#8a4a6a', '#f0a0a0', '#ffd8b8', '#a05a78'] : ['#2a5a9a', '#7ac0f0', '#b0e0ff', '#3a6aaa'];
  const water = [0, 1].map((f) =>
    makeSprite(16, 16, (p) => {
      p(0, 0, 16, 16, wc[0]);
      p(0, 4, 16, 1, wc[1]);
      for (let i = 0; i < 4; i++) p((i * 5 + f * 3) % 16, 3 + (i % 2), 3, 1, wc[2]);
      p((f * 6 + 4) % 16, 9, 4, 1, wc[3]);
      p((f * 6 + 11) % 16, 13, 3, 1, wc[3]);
    }),
  );
  const lc = {
    augu: ['#7a4a22', '#a8703a'],
    garden: ['#7a4a22', '#a8703a'],
    park: ['#7a4a22', '#a8703a'],
    street: ['#5a5a66', '#8a8a96'],
    yard: ['#7a4a22', '#a8703a'],
    river: ['#a87a3a', '#d8b070'],
    stair: ['#55555e', '#8a8a94'],
    hall: ['#7a4a22', '#a8703a'],
    town: ['#7a4a22', '#a8703a'],
    boss: ['#7a4a22', '#a8703a'],
  }[th];
  const ladder = makeSprite(16, 16, (p) => {
    p(2, 0, 2, 16, lc[0]);
    p(12, 0, 2, 16, lc[0]);
    p(2, 0, 1, 16, lc[1]);
    p(12, 0, 1, 16, lc[1]);
    for (let y = 2; y < 16; y += 5) {
      p(2, y, 12, 2, lc[0]);
      p(2, y, 12, 1, lc[1]);
    }
  });
  const hedge = makeSprite(16, 16, (p) => {
    p(0, 0, 16, 16, '#2f6a3a');
    for (let i = 0; i < 10; i++) p((i * 7) % 14, (i * 5) % 14, 3, 2, i % 2 ? '#3f7f44' : '#24562e');
    p(0, 0, 16, 1, '#4a8a4a');
  });
  tiles[th] = { top, fill, brick, plank, jar, used, glass, spring, slip, water, ladder, hedge };
}
for (const k of Object.keys(THEMES) as Theme[]) buildTiles(k);
tiles.hall.top = makeSprite(16, 16, (p) => {
  p(0, 0, 16, 16, '#6a3e1e');
  p(0, 0, 16, 7, '#c08a4a');
  p(0, 0, 16, 1, '#e8b878');
  for (let i = 0; i < 4; i++) {
    p(i * 4, 1, 1, 6, '#8a5a2a');
    p(i * 4 + 1 + (i % 2), 3, 2, 1, '#d8a868');
  }
  p(0, 7, 16, 1, '#4a2a12');
});
/* тайлы: мостовая, забор, сад */
(() => {
  const T = tiles.town;
  T.top = makeSprite(16, 16, (p) => {
    p(0, 0, 16, 16, '#5e5e68');
    p(0, 0, 16, 1, '#9a9aa2');
    p(0, 1, 16, 1, '#74747e');
    p(3, 3, 2, 1, '#6c6c76');
    p(11, 8, 2, 1, '#52525c');
    p(2, 5, 9, 2, '#f0f0ea');
    p(0, 10, 16, 1, '#d8c8ac');
    p(0, 11, 16, 4, '#b49c80');
    p(7, 11, 1, 4, '#94806a');
    p(15, 11, 1, 4, '#94806a');
    p(0, 15, 16, 1, '#4a3c30');
  });
  const lawn = (sd: number) =>
    makeSprite(16, 16, (p) => {
      const R = seededRandom(sd);
      p(0, 0, 16, 16, '#2c6426');
      for (let i = 0; i < 26; i++) p((R() * 15) | 0, (R() * 15) | 0, 2, 1, GRASS_RAMP[(R() * 4) | 0]);
      if (sd % 3 === 0)
        for (let i = 0; i < 3; i++) {
          const x = (R() * 13) | 0,
            y = (R() * 13) | 0;
          p(x, y, 2, 2, ['#f4f4ea', '#f0d060', '#f0a0b8'][i]);
        }
    });
  const lawns = [1, 2, 3, 4, 5, 7, 8].map(lawn);
  T.fills = lawns;
  T.fill = lawns[0];
  T.fill2 = makeSprite(16, 16, (p, g) => {
    g.drawImage(lawns[1], 0, 0);
    for (let i = 0; i < 3; i++) {
      const x = i * 5 + (i ? 1 : 0);
      p(x, 1, 4, 13, '#9a5c30');
      p(x, 1, 1, 13, '#c48450');
      p(x + 3, 1, 1, 13, '#6a3c1e');
    }
    p(0, 4, 16, 1, '#6a3c1e');
    p(0, 5, 16, 1, '#b0703c');
    p(0, 10, 16, 1, '#6a3c1e');
    p(0, 14, 16, 2, GRASS_RAMP[0]);
  });
})();
