import { SFX } from '@/game/core/audio';
import { clamp, random } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { popup, puff } from '@/game/engine/effects';
import { collide } from '@/game/engine/physics';
import { game, player, setShake, shots } from '@/game/engine/state';
import type { Boss } from '@/game/types';

/* ---------- босс ---------- */
export function updateNeighbour(b: Boss) {
  if (b.inv > 0) b.inv--;
  b.vy = Math.min(b.vy + 0.35, 6);
  if (b.st === 'intro') {
    if (!game.dialog) {
      b.st = 'walk';
      b.t = 0;
    }
    collide(b, 0, b.vy);
    return;
  }
  if (b.st === 'dead') {
    collide(b, 0, b.vy);
    return;
  }
  const hard = b.hp <= b.max / 2;
  b.dir = b.st === 'dash' ? b.dir : player.x < b.x ? -1 : 1;
  if (b.st === 'walk') {
    b.vx = (hard ? 1.1 : 0.8) * b.dir;
    if (b.t > (hard ? 70 : 100)) {
      b.st = Math.random() < 0.5 ? 'throw' : 'wind';
      b.t = 0;
    }
  } else if (b.st === 'throw') {
    b.vx = 0;
    if (b.t === 20 || b.t === 40 || (hard && (b.t === 60 || b.t === 10))) {
      SFX.throw();
      const d = player.x - b.x;
      shots.push({
        x: b.x + 10,
        y: b.y + 6,
        vx: clamp(d / 48, -3, 3) + random(-0.4, 0.4),
        vy: -4.2 - random(0, 1),
        t: 200,
        k: 'fuse',
        w: 6,
        h: 8,
        g: 0.2,
      });
    }
    if (b.t > 75) {
      b.st = 'walk';
      b.t = 0;
    }
  } else if (b.st === 'wind') {
    b.vx = 0;
    if (b.t % 6 === 0) SFX.drill();
    if (b.t === 1) popup(b.x - 10, b.y - 10, 'ЖЖЖЖ!', PAL.o);
    if (b.t > 40) {
      b.st = 'dash';
      b.t = 0;
    }
  } else if (b.st === 'dash') {
    b.vx = (hard ? 3.6 : 3) * b.dir;
    if (b.t % 5 === 0) puff(b.x + 10, b.y + 28, 2, '#d8c8a8', 0.5, 0.4);
  } else if (b.st === 'stun') {
    b.vx = 0;
    if (b.t > (hard ? 80 : 110)) {
      b.st = 'walk';
      b.t = 0;
    }
  }
  collide(b, b.vx, b.vy);
  if (b.st === 'dash' && b.hx) {
    b.st = 'stun';
    b.t = 0;
    SFX.boss();
    setShake(10);
    puff(b.dir > 0 ? b.x + 20 : b.x, b.y + 6, 14, '#e8e0d0', 1.6);
    popup(b.x - 6, b.y - 10, 'Уй!', PAL.y);
    for (let i = 0; i < 3; i++)
      shots.push({ x: random(40, 290), y: -10 - i * 30, vx: 0, vy: 1, t: 300, k: 'fuse', w: 6, h: 8, g: 0.12 });
  }
}
