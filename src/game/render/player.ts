import { ctx } from '@/game/core/canvas';
import { dust } from '@/game/engine/effects';
import { drawRide } from '@/game/engine/ride';
import { camera, game, level, player } from '@/game/engine/state';
import { drawSprite } from '@/game/render/sprite';
import { VARLEY_NORMAL, VARLEY_SUPER } from '@/game/sprites/varley';

export function drawPlayer() {
  const p = player;
  if (level.ride) {
    drawRide(p);
    return;
  }
  if (p.inv > 0 && !p.dead && p.inv % 8 < 4) return;
  let im;
  const VAR = p.super ? VARLEY_SUPER : VARLEY_NORMAL;
  if (p.dead) im = VAR.hurt;
  else if (p.inv > 70) im = VAR.hurt;
  else if (p.atk > 0) im = p.onG ? VAR.atk : VAR.atkJ;
  else if (!p.onG) im = p.vy < 0 ? VAR.jump : VAR.fall;
  else if (Math.abs(p.vx) > 0.3) im = VAR.run[Math.floor(p.run) % 4];
  else im = VAR.idle[Math.floor(game.tick / 40) % 2];
  if (p.climb) im = Math.floor(p.run) % 2 ? VAR.jump : VAR.fall;
  if (p.drinkT > 0 && !p.crouch && !p.dead) {
    const VS = p.super ? VARLEY_SUPER : VARLEY_NORMAL;
    if (p.big) {
      const X = Math.round(p.x + p.w / 2 - 12.5 - camera.x),
        Y = Math.round(p.y + p.h - 22 - camera.y);
      ctx.drawImage(p.dir < 0 ? (VS.crouch.f ?? VS.crouch) : VS.crouch, X, Y, 25, 22);
    } else drawSprite(VS.crouch, p.x + p.w / 2 - 9, p.y + p.h - 16, p.dir < 0);
    return;
  }
  if (p.crouch && !p.dead) {
    if (p.big) {
      const X = Math.round(p.x + p.w / 2 - 12.5 - camera.x),
        Y = Math.round(p.y + p.h - 22 - camera.y);
      ctx.drawImage(p.dir < 0 ? (VAR.crouch.f ?? VAR.crouch) : VAR.crouch, X, Y, 25, 22);
    } else drawSprite(VAR.crouch, p.x + p.w / 2 - 9, p.y + p.h - 16, p.dir < 0);
    return;
  }
  const big = p.big ? (p.growT > 0 && !p.super && p.growT % 8 < 4 ? 0 : 1) : p.growT > 0 && p.growT % 8 < 4 ? 1 : 0;
  if (big) {
    const sw = 25,
      sh = 31;
    ctx.save();
    const X = Math.round(p.x + p.w / 2 - sw / 2 - camera.x),
      Y = Math.round(p.y + p.h - sh - camera.y);
    const src = (p.climb ? Math.floor(p.run) % 2 : p.dir < 0) ? (im.f ?? im) : im;
    ctx.drawImage(src, X, Y, sw, sh);
    ctx.restore();
  } else drawSprite(im, p.x + p.w / 2 - 9, p.y + p.h - 22, p.climb ? Math.floor(p.run) % 2 : p.dir < 0);
  if (p.under === 's' && Math.abs(p.vx) > 1 && game.tick % 4 === 0) dust(p.x + 5, p.y + p.h, 1);
}
