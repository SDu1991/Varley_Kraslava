import { SFX } from '@/game/core/audio';
import { GROUND_ROW, TILE, VIEW_W, ctx } from '@/game/core/canvas';
import { puff } from '@/game/engine/effects';
import { tileAt } from '@/game/engine/physics';
import { season } from '@/game/engine/season';
import { camera, game, level } from '@/game/engine/state';
import { ICE_FLOES } from '@/game/sprites/festive';
import type { Entity, Mover } from '@/game/types';

/* ---------- кнопки меню ---------- */
/* ---------- река: ничего не испаряется, сом Степаныч ---------- */
export const WATER_LINE = GROUND_ROW * TILE + 8;
export const isOffScreen = (e: Entity) => e.x < camera.x - 40 || e.x > camera.x + VIEW_W + 40;
export const isOverWater = (e: Entity) => tileAt(Math.floor((e.x + e.w / 2) / TILE), GROUND_ROW + 1) === '~';
export const splash = (x: number, n = 10, s = 1.5) => puff(x, WATER_LINE, n, '#c8ecff', s, 2, 0.14);
/* пиво и кефир плавают, а не тонут */
export function floatIt(e: Entity) {
  if (!isOverWater(e) || e.y + e.h < WATER_LINE) return;
  if (!e.fl) {
    e.fl = 1;
    splash(e.x + e.w / 2, 8);
    SFX.splash();
  }
  e.y = WATER_LINE - e.h + 3 + Math.sin(e.t / 16) * 1.2;
  e.vy = 0;
  e.vx = 0;
}
/* льдины качаются каждая на своём месте, не режутся о берег и не закрывают плоты */
export function drawFloes() {
  if (game.levelIndex !== 6 || season !== 0) return;
  const t = game.tick,
    gy = GROUND_ROW * TILE;
  for (let a = 0; a < level.w; a++) {
    if (tileAt(a, GROUND_ROW + 1) !== '~' || tileAt(a - 1, GROUND_ROW + 1) === '~') continue;
    let b = a;
    while (b < level.w && tileAt(b, GROUND_ROW + 1) === '~') b++;
    const x0 = a * TILE - camera.x,
      w = (b - a) * TILE;
    if (x0 > VIEW_W || x0 + w < 0) continue;
    const n = Math.max(1, Math.floor(w / 48)),
      sg = w / n;
    for (let i = 0; i < n; i++) {
      const im = ICE_FLOES[(i + a) % 4],
        X = x0 + i * sg + 2 + ((sg - im.width - 4) * (Math.sin(t * 0.007 + i * 1.7 + a) + 1)) / 2;
      ctx.drawImage(im, Math.round(X), Math.round(gy + 6 - camera.y + Math.sin(t / 30 + i * 2)));
    }
  }
}
/* плот тонет на пару секунд и всплывает на то же место */
export function sinkOf(m: Mover) {
  if (!m.sk) return 0;
  m.sk++;
  const t = m.sk;
  if (t === 210) splash(m.x + m.w / 2, 10);
  if (t >= 240) {
    m.sk = 0;
    return 0;
  }
  return t < 14 ? -Math.sin((t / 14) * 3.14) * 9 : t < 50 ? (t - 14) * 0.9 : t < 205 ? 32 : 32 * (1 - (t - 205) / 35);
}
