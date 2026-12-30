import { TILE } from '@/game/core/canvas';
import { createLevel } from '@/game/levels/builder';
import { DECO } from '@/game/sprites/deco';
import type { Level, ObstacleKind } from '@/game/types';

function townDeco(L: Level, seg: number[][]) {
  const H0 = [3, 1, 2, 8, 7, 5, 0, 4, 9, 6, 10],
    G = ['ztwt0', 'ztwf0', 'ztwt1', 'ztwt2', 'ztwf1'];
  let hi = 0,
    gi = 0;
  for (const [a, b, t] of seg) {
    let x = a * TILE + 4;
    const e = (b + 1) * TILE - 4,
      put = (k: string, X: number) => L.d(k, X / TILE, t - 18 / 16);
    while (x < e - 20) {
      const h = 'ztwh' + H0[hi % 11],
        hw = DECO[h].width;
      if (x + hw <= e) {
        const g = G[gi++ % 5],
          gw = DECO[g].width;
        if (x + hw + gw - 8 <= e) put(g, x + hw - 4);
        put(h, x);
        x += hw + gw + 6;
        hi++;
        if (hi % 2 === 0 && x + 60 <= e) {
          put('ztwshed', x);
          x += 60;
        }
      } else {
        const g = G[gi++ % 5],
          gw = DECO[g].width;
        if (x + gw <= e) put(g, x);
        x += gw + 2;
      }
    }
  }
}
export function levelPetrovich() {
  const L = createLevel(330, 'town');
  L.name = 'Петрович на колёсах';
  L.door = 'К РЕКЕ';
  L.food = [];
  L.ride = 1;
  L.mus = 'ride';
  L.start = [3, 4];
  const seg = [
    [0, 34, 5],
    [35, 62, 6],
    [67, 96, 6],
    [97, 128, 7],
    [133, 164, 7],
    [165, 196, 8],
    [201, 232, 8],
    [233, 264, 9],
    [269, 329, 9],
  ];
  seg.forEach(([a, b, t]) => L.ground(a, b, t));
  const top = (x: number) => {
    const s = seg.find((q) => x >= q[0] && x <= q[1]);
    return s ? s[2] : 9;
  };
  const o = (tp: ObstacleKind, x: number) => L.e('O', x, top(x), { tp }),
    arc = (x: number, h = 0) =>
      [2.5, 3.2, 3.2, 2.5].forEach((d, i) => L.e('C', x - 2 + i, Math.max(0, top(x) - d - 1 - h))),
    row = (x: number, n: number) => {
      for (let i = 0; i < n - 2; i++) L.e('C', x + i, top(x + i) - 1);
    },
    gap = (x: number) => [3.2, 3.8, 3.2].forEach((d, i) => L.e('C', x + 0.5 + i, Math.max(0, top(x - 2) - d)));
  row(12, 6);
  o('cone', 24);
  arc(24);
  row(38, 5);
  o('bin', 48);
  arc(48);
  gap(63);
  o('cone', 74);
  arc(74);
  o('wash', 85);
  row(83, 6);
  o('crate', 103);
  arc(103);
  o('cone', 112);
  arc(112);
  row(118, 6);
  gap(129);
  o('wash', 141);
  row(139, 6);
  o('bin', 152);
  arc(152);
  o('crate', 160);
  arc(160);
  row(170, 5);
  o('wash', 180);
  row(178, 6);
  o('cone', 189);
  arc(189);
  gap(197);
  o('bin', 208);
  arc(208);
  o('wash', 218);
  row(216, 6);
  o('crate', 227);
  arc(227);
  row(237, 6);
  o('cone', 247);
  o('cone', 247.9);
  arc(247.6);
  o('wash', 257);
  row(255, 6);
  gap(265);
  o('crate', 277);
  arc(277);
  o('bin', 286);
  arc(286);
  row(292, 8);
  for (const x of [68, 134, 202, 270]) L.e('K', x, top(x) - 1);
  L.pits = [
    [63, 66, 6],
    [129, 132, 7],
    [197, 200, 8],
    [265, 268, 9],
  ];
  townDeco(L, seg);
  L.d('isign', 304, 9);
  L.facts = [
    {
      x: 304 * TILE,
      r: 40,
      d: 30,
      t: 'Кто строил Краславу',
      l: ['Дома в центре ставили немецкие', 'и еврейские мастера: их пригласил', 'граф Плятер.'],
      q: ['Крепко строили!', 'Петрович не прошиб.'],
    },
  ];
  L.e('E', 324, 8);
  return L;
}
