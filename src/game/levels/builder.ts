/* Конструктор уровней. Поле — 12 строк клеток: # земля, = дощечка, | лестница, ~ вода, B кирпич, ? банка. */
import { GROUND_ROW, TILE } from '@/game/core/canvas';
import type { Level, Theme } from '@/game/types';

const ROWS = 12;

export function createLevel(w: number, th: Theme): Level {
  const g = Array.from({ length: ROWS }, () => new Array<string>(w).fill('.'));
  const L: Level = {
    w,
    th,
    g,
    name: '',
    sub: '',
    food: [],
    ents: [],
    jars: {},
    deco: [],
    movers: [],
    start: [2, 8],
    springY: 0,
    arena: undefined,

    ground(x0, x1, top = GROUND_ROW, ch = '#') {
      for (let x = x0; x <= x1; x++) for (let y = top; y < ROWS; y++) g[y][x] = ch;
    },
    water(x0, x1) {
      for (let x = x0; x <= x1; x++) for (let y = GROUND_ROW + 1; y < ROWS; y++) g[y][x] = '~';
    },
    t(x, y, ch) {
      g[y][x] = ch;
    },
    plat(x, y, n) {
      for (let i = 0; i < n; i++) g[y][x + i] = '=';
    },
    jar(x, y, c = 'C') {
      g[y][x] = '?';
      L.jars[x + ',' + y] = c;
    },
    /** низкий туннель: пройти можно только пригнувшись */
    tun(x0, x1, ch) {
      for (let y = 2; y <= 7; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch;
      L.coins(x0, 8, x1 - x0 + 1);
    },
    lad(x, y0, y1) {
      for (let y = y0; y <= y1; y++) g[y][x] = '|';
    },
    e(k, x, y, o = {}) {
      L.ents.push({ k, x, y, ...o });
    },
    coins(x, y, n, dx = 1) {
      for (let i = 0; i < n; i++) L.e('C', x + i * dx, y);
    },
    d(k, x, y) {
      L.deco.push({ k, x, y });
    },
    spring(x) {
      L.deco.push(
        { k: 'whouse', x: x + 2.2, y: GROUND_ROW },
        { k: 'bfence', x, y: GROUND_ROW },
        { k: 'puddle', x: x + 0.7, y: GROUND_ROW + 0.25 },
        { k: 'tapbox', x: x + 1.1, y: GROUND_ROW },
        { k: 'gbench', x: x + 3.4, y: GROUND_ROW },
        { k: 'gbench', x: x + 6.2, y: GROUND_ROW },
      );
      L.springX = x * TILE + 18;
      L.springY = GROUND_ROW * TILE - 13;
    },
    sign(x, y, t, wide) {
      L.deco.push({ k: wide ? 'tsignw' : 'tsign', x, y, t });
    },
    mover(x, y, n, ax, dist, spd = 0.6) {
      const X = x * TILE,
        Y = y * TILE;
      L.movers.push({ x: X, y: Y, w: n * TILE, ax, dist: dist * TILE, spd, t: 0, ox: X, oy: Y, dx: 0, dy: 0 });
    },
  };
  return L;
}
