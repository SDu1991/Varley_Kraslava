import { GROUND_ROW, TILE, VIEW_W, ctx } from '@/game/core/canvas';
import { PAL } from '@/game/core/palette';
import { season } from '@/game/engine/season';
import { camera, game, level } from '@/game/engine/state';
import { drawSprite } from '@/game/render/sprite';
import { DECO } from '@/game/sprites/deco';
import { BONFIRE, FAIR_STALL, LIGO_TABLE, NEW_YEAR_TREE, PUMPKIN, SNOWMAN, WREATH } from '@/game/sprites/festive';
import { SPRAT } from '@/game/sprites/items';
import type { Picture } from '@/game/types';

export function drawFest() {
  const t = game.tick,
    gy = GROUND_ROW * TILE,
    se = season,
    at = (im: Picture, tx: number, y = gy) => drawSprite(im, tx * TILE, y - im.height + 2);
  if (game.levelIndex === 6 && se === 1) {
    at(LIGO_TABLE, 89.6);
    at(BONFIRE[Math.floor(t / 7) % 4], 92);
    drawSprite(WREATH, 94.3 * TILE, gy - 16);
    for (let i = 0; i < 7; i++) {
      const k = (t * 0.8 + i * 17) % 110;
      ctx.globalAlpha = 1 - k / 110;
      ctx.fillStyle = i % 2 ? PAL.y : PAL.o;
      ctx.fillRect(
        Math.round(92 * TILE + 15 + Math.sin(t / 17 + i * 2) * 8 - camera.x),
        Math.round(gy - 40 - k * 0.5 - camera.y),
        1,
        1,
      );
    }
    ctx.globalAlpha = 1;
    {
      const X = 92 * TILE + 15 - camera.x,
        Y = gy - 34 - camera.y,
        q = ctx.createRadialGradient(X, Y, 2, X, Y, 40);
      q.addColorStop(0, 'rgba(255,190,80,' + (0.42 + Math.sin(t / 6) * 0.06) + ')');
      q.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = q;
      ctx.fillRect(X - 40, Y - 40, 80, 80);
    }
  }
  if (game.levelIndex === 4 && se === 2) {
    at(FAIR_STALL, 115.8);
    at(PUMPKIN, 119.2);
  }
  if (se === 3 && (level.th === 'street' || level.th === 'yard')) {
    for (const d of level.deco)
      if (d.k === 'olamp' || d.k === 'lamp') {
        const X = Math.round(d.x * TILE - camera.x),
          im = DECO[d.k],
          Y = Math.round(d.y * TILE - camera.y);
        if (X < -50 || X > VIEW_W + 50) continue;
        const top = Y - im.height + 12;
        for (let i = -34; i <= 34; i++) {
          const a = Math.abs(i) / 34,
            y = Math.round(top + a * 30 - Math.sin(a * Math.PI) * -7);
          ctx.fillStyle = '#1a1430';
          ctx.fillRect(X + (im.width >> 1) + i, y, 1, 1);
          if (i % 7 === 0) {
            ctx.fillStyle = [PAL.r, PAL.y, PAL.c, PAL.g, PAL.o][(Math.abs(i / 7) + Math.floor(t / 24)) % 5];
            ctx.fillRect(X + (im.width >> 1) + i - 1, y + 1, 2, 3);
          }
        }
      }
  }
  if (game.levelIndex === 4 && se === 3) {
    at(NEW_YEAR_TREE[Math.floor(t / 26) % 2], 72.6);
    at(SNOWMAN, 81.7);
    drawSprite(SPRAT, 75.6 * TILE, gy - 6);
  }
}
