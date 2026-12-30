import { SFX } from '@/game/core/audio';
import { TILE, ctx } from '@/game/core/canvas';
import { clamp, pickOne, random } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { hasString } from '@/game/engine/amps';
import { dust, popup } from '@/game/engine/effects';
import { keys, pressed } from '@/game/engine/input';
import { collide } from '@/game/engine/physics';
import { die } from '@/game/engine/player';
import { camera, game, level, particles, setShake, shots } from '@/game/engine/state';
import { SLED } from '@/game/sprites/ride';
import { VARLEY_NORMAL } from '@/game/sprites/varley';
import type { ObstacleKind, Player } from '@/game/types';

export function updateRide(p: Player) {
  const FH = 38,
    CH = 25,
    end = p.x > (level.w - 16) * TILE,
    tg = end ? 1.5 : keys.l ? 1.9 : keys.r ? 3.3 : 2.6;
  p.dir = 1;
  p.vx += clamp(tg - p.vx, -0.06, 0.05);
  if (keys.d && p.onG && !p.crouch) {
    p.crouch = 1;
    p.y += FH - CH;
    p.h = CH;
  } else if (p.crouch && !keys.d) {
    p.y -= FH - CH;
    p.h = FH;
    p.crouch = 0;
  }
  if (p.onG) p.coy = 7;
  else if (p.coy > 0) p.coy--;
  if (pressed.j || pressed.u) p.buf = 9;
  else if (p.buf > 0) p.buf--;
  if (p.buf > 0 && p.coy > 0) {
    if (p.crouch) {
      p.y -= FH - CH;
      p.h = FH;
      p.crouch = 0;
    }
    p.vy = -6;
    p.buf = 0;
    p.coy = 0;
    p.onG = false;
    SFX.jump();
    dust(p.x + 15, p.y + p.h, 6);
  }
  if (!keys.j && !keys.u && p.vy < -2.6) p.vy = -2.6;
  p.vy = Math.min(p.vy + 0.34, 6);
  if (pressed.a && p.cd <= 0) {
    p.cd = 22;
    p.atk = 14;
    SFX.chord();
    for (const [y, v] of [
      [8, 0],
      [20, 0.1],
    ])
      shots.push({
        x: p.x + 26,
        y: p.y + y,
        vx: p.vx + 3.4,
        vy: v,
        t: hasString() ? 46 : 30,
        k: 'note',
        pro: hasString(),
        pl: 1,
        w: 7,
        h: 9,
      });
  }
  if (p.cd > 0) p.cd--;
  if (p.atk > 0) p.atk--;
  if (p.inv > 0) p.inv--;
  const was = p.onG,
    vy = p.vy;
  collide(p, p.vx, p.vy);
  if (!was && p.onG && vy > 2) {
    dust(p.x + 15, p.y + p.h, 7);
    SFX.bump();
    setShake(vy > 4 ? 4 : 0);
    if (vy > 4 && Math.random() < 0.5)
      popup(p.x + 10, p.y - 8, pickOne(['Уррр!', 'Бздынь!', 'Компрессор!']), '#e8e8e0');
  }
  if (p.onG) {
    p.run += p.vx * 0.1;
    if (game.tick % 4 === 0)
      particles.push({
        x: p.x + 2,
        y: p.y + p.h - 2,
        vx: -random(0.4, 1.2),
        vy: -random(0.2, 1),
        t: 12,
        col: Math.random() < 0.4 ? PAL.y : '#e8e0d0',
        g: 0.05,
      });
  }
  if (p.y > 12 * TILE + 10) die(true);
}
export const RIDEHIT: Record<ObstacleKind, string> = {
  cone: 'Конус!',
  bin: 'Мусорка!',
  crate: 'Ящик!',
  wash: 'Чьи-то панталоны!',
};
export function drawRide(p: Player) {
  const X = Math.round(p.x - camera.x - 7),
    B = Math.round(p.y + p.h - camera.y),
    bob = p.onG && Math.floor(p.run * 2) % 2 ? 1 : 0,
    duck = p.crouch;
  if (p.inv > 0 && !p.dead && p.inv % 8 < 4) return;
  const im =
    p.dead || p.inv > 70
      ? VARLEY_NORMAL.hurt
      : p.atk > 0
        ? VARLEY_NORMAL.atk
        : !p.onG
          ? VARLEY_NORMAL.jump
          : VARLEY_NORMAL.idle[0];
  if (duck) ctx.drawImage(VARLEY_NORMAL.crouch, X + 7, B - 31 + bob);
  else ctx.drawImage(im, X + 8, B - 41 + bob);
  ctx.drawImage(SLED, X, B - 23 + bob);
  for (const w of [6, 34]) {
    ctx.fillStyle = PAL.k;
    ctx.fillRect(X + w, B - 6, 6, 6);
    ctx.fillRect(X + w - 1, B - 5, 8, 4);
    ctx.fillStyle = '#8a8a9a';
    const a = Math.floor(p.run * 3) % 2;
    ctx.fillRect(X + w + (a ? 1 : 3), B - (a ? 4 : 5), 2, 2);
  }
  if (!p.dead && p.vx > 2.9)
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#ffffff80';
      ctx.fillRect(X - 14 - ((game.tick * 3 + i * 17) % 26), B - 34 + i * 9, 10, 1);
    }
}
