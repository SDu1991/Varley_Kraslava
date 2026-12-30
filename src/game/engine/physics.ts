import { createEntity } from '@/game/engine/factory';
import { SFX } from '@/game/core/audio';
import { GROUND_ROW, TILE } from '@/game/core/canvas';
import { pickOne } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { isBoss } from '@/game/engine/bossCommon';
import { popup, puff } from '@/game/engine/effects';
import { kill } from '@/game/engine/entities';
import { entities, grid, level, particles, player, setShake, stats } from '@/game/engine/state';
import { SOCK, SPRAT } from '@/game/sprites/items';
import type { Body, Box } from '@/game/types';

export function isSolid(c: string) {
  return c === '#' || c === 'B' || c === '?' || c === 'X' || c === 'T' || c === 's' || c === 'h';
}
export function tileAt(x: number, y: number) {
  if (x < 0 || x >= level.w) return 'B';
  if (y < 0) return '.';
  if (y >= 12) return '.';
  return grid[y][x];
}
/* ---------- физика ---------- */
export function collide(o: Body, dx: number, dy: number, isPl?: boolean) {
  o.x += dx;
  let x0 = Math.floor(o.x / TILE),
    x1 = Math.floor((o.x + o.w - 1) / TILE),
    y0 = Math.floor(o.y / TILE),
    y1 = Math.floor((o.y + o.h - 1) / TILE);
  o.hx = false;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      if (isSolid(tileAt(x, y))) {
        if (dx > 0) o.x = x * TILE - o.w;
        else if (dx < 0) o.x = (x + 1) * TILE;
        o.hx = true;
        x0 = Math.floor(o.x / TILE);
        x1 = Math.floor((o.x + o.w - 1) / TILE);
      }
  const pb = o.y + o.h;
  o.y += dy;
  o.onG = false;
  o.under = null;
  x0 = Math.floor(o.x / TILE);
  x1 = Math.floor((o.x + o.w - 1) / TILE);
  y0 = Math.floor(o.y / TILE);
  y1 = Math.floor((o.y + o.h - 0.01) / TILE);
  if (dy >= 0) {
    for (let x = x0; x <= x1; x++) {
      const y = y1,
        c = tileAt(x, y);
      if (
        isSolid(c) ||
        ((c === '=' || (c === '|' && tileAt(x, y - 1) !== '|' && !o.climb)) && !o.drop && pb <= y * TILE + 0.01)
      ) {
        if (o.y + o.h > y * TILE) {
          o.y = y * TILE - o.h;
          o.vy = 0;
          o.onG = true;
          o.under = c;
          o.ux = x;
          o.uy = y;
        }
      }
    }
  } else {
    for (let x = x0; x <= x1; x++) {
      const c = tileAt(x, y0);
      if (isSolid(c)) {
        o.y = (y0 + 1) * TILE;
        o.vy = 0;
        if (isPl) bumpTile(x, y0);
        break;
      }
    }
  }
}
function bumpTile(x: number, y: number) {
  const c = grid[y][x];
  SFX.bump();
  if (c === 'B' && player.big && !level.boss && y < GROUND_ROW - 1) {
    grid[y][x] = '.';
    SFX.crash();
    setShake(4);
    for (let i = 0; i < 4; i++)
      particles.push({
        x: x * TILE + 4 + (i % 2) * 8,
        y: y * TILE + 4 + (i > 1 ? 8 : 0),
        vx: i % 2 ? 1.2 : -1.2,
        vy: -3 - (i > 1 ? 0 : 1),
        t: 50,
        col: '#a84a3a',
        s: 4,
        g: 0.25,
      });
    popup(x * TILE - 4, y * TILE - 10, 'БУМ!', PAL.y);
    stats.coins++;
    return;
  }
  if (c === '?') {
    grid[y][x] = 'X';
    let it = level.jars[x + ',' + y] || 'C';
    if (it === 'C' && Math.random() < 0.3) it = pickOne(['P', 'P', 'frog', 'sock']);
    if (it === 'P') {
      entities.push(createEntity({ k: 'P', x: x * TILE + 4, y: y * TILE - 16, w: 7, h: 15, t: 0, pop: 1 }));
      popup(x * TILE - 12, y * TILE - 22, 'Пивас из запасов Петровича!', PAL.y);
    } else if (it === 'frog') {
      entities.push(
        createEntity({
          k: 'frog',
          x: x * TILE + 3,
          y: y * TILE - 10,
          w: 10,
          h: 8,
          vx: 0,
          vy: -3,
          t: 0,
          dir: player.x < x * TILE ? 1 : -1,
        }),
      );
      SFX.frog();
      popup(x * TILE, y * TILE - 14, 'Ква!', PAL.g);
    } else if (it === 'sock') {
      particles.push({ x: x * TILE + 4, y: y * TILE - 10, vx: 0.6, vy: -3.5, t: 70, img: SOCK, g: 0.15 });
      popup(x * TILE - 24, y * TILE - 16, 'Носок Петровича?!', PAL.w);
    } else if (it === 'C') {
      stats.coins++;
      SFX.coin();
      particles.push({ x: x * TILE + 3, y: y * TILE - 8, vx: 0, vy: -3, t: 24, img: SPRAT, g: 0.2 });
      popup(x * TILE + 2, y * TILE - 10, '+1', PAL.y);
    } else entities.push(createEntity({ k: 'H', x: x * TILE + 4, y: y * TILE - 14, w: 7, h: 13, t: 0, pop: 1 }));
    puff(x * TILE + 8, y * TILE, 6, '#d0f4f0');
  }
  for (const e of entities)
    if (
      e.en &&
      e.hp &&
      !isBoss(e) &&
      Math.abs(e.x + e.w / 2 - (x * TILE + 8)) < 12 &&
      Math.abs(e.y + e.h - y * TILE) < 3
    )
      kill(e, 'note');
}
export const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
