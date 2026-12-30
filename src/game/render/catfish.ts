import { VIEW_H, VIEW_W, ctx } from '@/game/core/canvas';
import { clamp } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { camera, game } from '@/game/engine/state';
import { WATER_LINE } from '@/game/engine/water';
import { CATFISH } from '@/game/sprites/catfish';
import type { Boss } from '@/game/types';

export function drawCatfish(b: Boss | null) {
  if (!b) return;
  const im =
    b.st === 'dead' || b.st === 'stun' || b.stn
      ? CATFISH.s
      : b.op > 0 ||
          b.st === 'leap' ||
          (b.st === 'intro' &&
            game.dialog &&
            game.dialog.lines[game.dialog.i][0] === 'Сом' &&
            Math.floor(game.tick / 8) % 2)
        ? CATFISH.o
        : CATFISH.n;
  const X = Math.round(b.x + b.w / 2 - camera.x),
    Y = Math.round(b.y + b.h / 2 - camera.y),
    wy = WATER_LINE - camera.y;
  let a = b.st === 'leap' ? clamp(b.vy * 0.11, -0.75, 0.75) : b.st === 'bye' && b.t > 30 ? 0.5 : 0;
  const body = () => {
    ctx.save();
    ctx.translate(X, Y);
    ctx.scale(b.dir, b.st === 'dead' ? -1 : 1);
    ctx.rotate(a);
    ctx.drawImage(im, -34, -18);
    ctx.restore();
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(-9, -60, VIEW_W + 18, wy + 60);
  ctx.clip();
  if (b.inv > 0 && b.inv % 8 < 4 && b.st !== 'dead') ctx.globalAlpha = 0.45;
  body();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.rect(-9, wy, VIEW_W + 18, VIEW_H);
  ctx.clip();
  ctx.globalAlpha = 0.42;
  body();
  ctx.restore();
  if (b.y < wy + camera.y && b.y + b.h > WATER_LINE - 2) {
    ctx.fillStyle = '#e8f8ff';
    for (let i = 0; i < 9; i++)
      ctx.fillRect(X - 26 + i * 6 + Math.round(Math.sin(game.tick / 7 + i) * 1.5), Math.round(wy) - 1 + (i % 2), 4, 1);
  }
  if ((b.st === 'stun' || b.stn) && b.y < WATER_LINE)
    for (let i = 0; i < 3; i++) {
      const q = game.tick / 12 + i * 2.1;
      ctx.fillStyle = PAL.y;
      ctx.fillRect(Math.round(X + Math.cos(q) * 18), Math.round(Y - 24 + Math.sin(q) * 4), 2, 2);
    }
}
