import { createEntity } from '@/game/engine/factory';
import { SFX, playMusic } from '@/game/core/audio';
import { GROUND_ROW, TILE, VIEW_W, ctx } from '@/game/core/canvas';
import { clamp, pickOne } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { drawText } from '@/game/core/text';
import { popup, puff } from '@/game/engine/effects';
import { boss, camera, entities, game, level, player, setShake, setShots, shots } from '@/game/engine/state';
import { drawSprite } from '@/game/render/sprite';
import { COUNT } from '@/game/sprites/count';
import { LAMP } from '@/game/sprites/items';
import type { Boss } from '@/game/types';

export function updateCount(b: Boss) {
  if (b.inv > 0) b.inv--;
  const hard = b.hp <= b.max / 2,
    cx = player.x + player.w / 2 - 11,
    RW = level.w * TILE;
  for (const q of b.lm)
    if (--q.w === 0) {
      shots.push({ k: 'lamp', x: q.x, y: 4, vx: 0, vy: 2, g: 0.22, w: 22, h: 16, t: 200 });
      SFX.bump();
    }
  b.lm = b.lm.filter((q) => q.w > 0);
  const fly = (x: number, y: number, s: number) => {
    b.x += (x - b.x) * s;
    b.y += (y - b.y) * 0.06;
  };
  if (b.st === 'intro') {
    fly(b.x, 64 + Math.sin(game.tick / 18) * 5, 0);
    if (!game.dialog) {
      b.st = 'float';
      b.t = 0;
    }
    return;
  }
  if (b.st === 'dead') {
    fly(RW / 2 - 11, 58 + Math.sin(game.tick / 22) * 6, 0.03);
    b.a = 0.7;
    return;
  }
  if (b.st !== 'swoop') b.dir = player.x < b.x ? -1 : 1;
  if (b.st === 'float') {
    b.a = 1;
    fly(clamp(cx + Math.sin(b.t / 26) * 58, 20, RW - 46), 60 + Math.sin(b.t / 16) * 9, hard ? 0.034 : 0.022);
    if (b.t > (hard ? 70 : 105)) {
      b.st = ['plate', 'lamp', 'swoop'][b.n++ % 3];
      b.t = 0;
    }
  } else if (b.st === 'plate') {
    fly(b.x, 54, 0);
    if (b.t === 1) popup(b.x - 20, b.y - 10, 'Фамильный сервиз!', PAL.c);
    if ([22, 40, 58].includes(b.t) || (hard && b.t === 76)) {
      SFX.throw();
      shots.push({
        k: 'plate',
        x: b.x + 7,
        y: b.y + 12,
        vx: clamp((cx + 11 - b.x) / 44, -2.7, 2.7),
        vy: -1.8,
        g: 0.11,
        t: 220,
        w: 8,
        h: 8,
      });
    }
    if (b.t > 98) {
      b.st = 'float';
      b.t = 0;
    }
  } else if (b.st === 'lamp') {
    fly(b.x, 46, 0);
    if (b.t === 1) popup(b.x - 10, b.y - 10, 'Люстру вниз!', PAL.c);
    if (b.t === 14 || b.t === 50 || (hard && (b.t === 32 || b.t === 68))) {
      b.lm.push({ x: clamp(player.x + player.w / 2 - 11 + player.vx * 10, 18, RW - 40), w: 38 });
      SFX.drill();
    }
    if (b.t > 118) {
      b.st = 'float';
      b.t = 0;
    }
  } else if (b.st === 'swoop') {
    if (b.t === 1) {
      b.side = player.x > RW / 2 ? -1 : 1;
      popup(b.x - 10, b.y - 8, 'Сквозь стены!', PAL.c);
    }
    if (b.t < 40) {
      b.a = 1 - (b.t / 40) * 0.9;
      b.x += b.side * 2.5;
      b.y += (50 - b.y) * 0.05;
    } else if (b.t < 78) {
      b.a = 0;
      b.x = b.side < 0 ? -34 : RW + 12;
      b.y = GROUND_ROW * TILE - 31;
      b.dir = -b.side;
      if (b.t === 44) {
        SFX.gull();
        popup(b.side < 0 ? 20 : RW - 70, GROUND_ROW * TILE - 46, 'У-у-у-у!', PAL.r);
      }
    } else {
      b.a = 1;
      b.x += -b.side * (hard ? 4.1 : 3.3);
      if (b.t % 4 === 0) puff(b.x + 11, b.y + 26, 2, '#b8c8ff', 0.5, 0.4);
      if ((b.side < 0 && b.x > RW - 54) || (b.side > 0 && b.x < 30)) {
        b.st = 'stun';
        b.t = 0;
        SFX.boss();
        setShake(6);
        popup(b.x - 6, b.y - 10, 'Ох, парик!', PAL.y);
      }
    }
  } else if (b.st === 'stun') {
    b.y += (GROUND_ROW * TILE - 31 - b.y) * 0.2;
    if (b.t > (hard ? 80 : 110)) {
      b.st = 'float';
      b.t = 0;
    }
  }
}
export function countHit(b: Boss) {
  if (b.st === 'float' || b.st === 'plate' || b.st === 'lamp') {
    b.x = clamp(b.x + (player.x < b.x ? 1 : -1) * 18, 18, level.w * TILE - 44);
    if (Math.random() < 0.45)
      popup(b.x - 16, b.y - 8, pickOne(['Фальшь!', 'Какой моветон!', 'Мои уши!', 'Это не полонез!']), PAL.c);
  }
}
export function countEnd(b: Boss) {
  b.hp = 0;
  b.st = 'dead';
  b.en = 0;
  b.lm = [];
  setShots([]);
  playMusic(null);
  setTimeout(() => {
    if (boss !== b) return;
    game.dialog = {
      lines: [
        ['Граф', 'Довольно! У меня на балах играли хуже… Но тише!'],
        ['Варлей', 'Граф, приходи вечером. У нас квартирник, будет холодец.'],
        ['Граф', 'Приду. Дверь не открывай — я сквозь стену.'],
      ],
      i: 0,
      c: 0,
      done: () => {
        entities.push(createEntity({ k: 'E', x: 19 * TILE - 7, y: 8 * TILE - 32, w: 30, h: 48 }));
        SFX.door();
        playMusic('hall');
      },
    };
  }, 700);
}
export function drawCount(e: Boss) {
  for (const q of e.lm) {
    const X = Math.round(q.x - camera.x),
      k = (38 - q.w) / 38;
    ctx.fillStyle = '#000000';
    ctx.globalAlpha = 0.25 + k * 0.35;
    ctx.fillRect(X + Math.round(9 - 9 * k), Math.round(GROUND_ROW * TILE - camera.y), Math.round(4 + 18 * k), 2);
    ctx.globalAlpha = 1;
    ctx.drawImage(LAMP, X - 2 + Math.round(Math.sin(q.w) * 1.5), 4);
  }
  if (e.inv > 0 && e.inv % 6 < 3) return;
  const a = e.a === undefined ? 1 : e.a;
  if (a <= 0) {
    if (e.t % 10 < 5)
      drawText('!', e.side < 0 ? 10 : VIEW_W - 10, Math.round(GROUND_ROW * TILE - camera.y - 24), PAL.r, 'center', 16);
    return;
  }
  const im =
    e.st === 'stun' || e.inv > 14
      ? COUNT.hu
      : e.st === 'plate' || e.st === 'lamp' || (e.st === 'swoop' && e.t > 70)
        ? COUNT.an
        : COUNT.fl[Math.floor(game.tick / 12) % 2];
  ctx.globalAlpha = a * 0.88;
  drawSprite(im, e.x - 2, e.y - 2, e.dir < 0);
  ctx.globalAlpha = 1;
  if (e.st === 'stun')
    for (let i = 0; i < 3; i++) {
      const g = game.tick / 8 + i * 2.1;
      ctx.fillStyle = PAL.y;
      ctx.fillRect(
        Math.round(e.x - camera.x + 11 + Math.cos(g) * 11),
        Math.round(e.y - camera.y - 5 + Math.sin(g) * 3),
        2,
        2,
      );
    }
}
