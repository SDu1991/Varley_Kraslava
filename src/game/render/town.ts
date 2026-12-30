/* Городок, по которому Варлей едет на Петровиче: улица, машины, живая изгородь и ямы. */
import { HEDGE_HEIGHT, HEDGE_TILES, townScene } from '@/game/backgrounds/town';
import { GROUND_ROW, TILE, VIEW_W, ctx } from '@/game/core/canvas';
import { PAL } from '@/game/core/palette';
import { isSolid, tileAt } from '@/game/engine/physics';
import { camera, game, level, player } from '@/game/engine/state';
import { drawPit } from '@/game/render/pits';
import { drawSprite } from '@/game/render/sprite';
import { DECO } from '@/game/sprites/deco';
import { HINTU } from '@/game/sprites/ride';
import { CAR, CARZ } from '@/game/sprites/town';

export function drawTown(cx: number) {
  const B = townScene(),
    fx = -Math.round((cx * 0.08) % 640),
    fy = Math.round(-6 - (camera.y + 20) * 0.18);
  ctx.drawImage(B.far, fx, fy);
  ctx.drawImage(B.far, fx + 640, fy);
  const my = Math.round(GROUND_ROW * TILE - camera.y - 118),
    mx = -Math.round((cx * 0.4) % 960);
  ctx.drawImage(B.mid, mx, my);
  ctx.drawImage(B.mid, mx + 960, my);
  CAR.forEach((_, i) => {
    const r = i % 2 ? 1 : -1,
      x = Math.round((((i * 197 + game.tick * r * (0.5 + i * 0.13) - cx * 0.4) % 480) + 480) % 480) - 60;
    ctx.drawImage(r > 0 ? CARZ[i] : (CARZ[i].f ?? CARZ[i]), x, my + (r > 0 ? 98 : 91) - 3);
  });
  /* ямы */
  for (const [a, b, t] of level.pits || []) {
    const x = Math.round(a * TILE - cx),
      w = (b - a + 1) * TILE,
      y = Math.round(t * TILE - camera.y);
    if (x > VIEW_W + 4 || x + w < -4) continue;
    drawPit(x, y, w, t);
  }
}
export function drawHedge() {
  const x0 = Math.floor(camera.x / TILE);
  for (let x = x0; x <= x0 + VIEW_W / TILE + 1; x++) {
    let y = 0;
    while (y < 12 && !isSolid(tileAt(x, y))) y++;
    if (y > 11) continue;
    ctx.drawImage(
      HEDGE_TILES[((x * 7) & 15) % 4],
      x * TILE - Math.round(camera.x),
      y * TILE - HEDGE_HEIGHT - Math.round(camera.y),
    );
  }
  for (const [a, b, t] of level.pits || [])
    for (const X of [a * TILE - 14, (b + 1) * TILE + 2]) {
      const x = Math.round(X - camera.x),
        y = Math.round(t * TILE - camera.y);
      if (x < -20 || x > VIEW_W + 4) continue;
      for (let i = 0; i < 12; i += 4) {
        ctx.fillStyle = i % 8 ? PAL.w : PAL.r;
        ctx.fillRect(x + i, y - 20, 4, 6);
      }
      ctx.fillStyle = '#e8e4dc';
      ctx.fillRect(x + 1, y - 14, 2, 14);
      ctx.fillRect(x + 9, y - 14, 2, 14);
      if (X === a * TILE - 14 && player.x < X)
        ctx.drawImage(HINTU, x - 1, y - 38 + Math.round(Math.sin(game.tick / 9) * 1.5));
    }
  for (const d of level.deco) if (d.k === 'isign') drawSprite(DECO.isign, d.x * TILE, d.y * TILE - 24);
}
