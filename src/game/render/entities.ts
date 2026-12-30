import { isBoss } from '@/game/engine/bossCommon';
import { GROUND_ROW, TILE, VIEW_W, ctx } from '@/game/core/canvas';
import { random } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { drawText } from '@/game/core/text';
import { drawAmp } from '@/game/engine/amps';
import { catfishActive } from '@/game/engine/catfishBoss';
import { drawCount } from '@/game/engine/countBoss';
import { drawInter } from '@/game/engine/fountain';
import { nearShop } from '@/game/engine/shop';
import { boss, camera, entities, game, level, player, shots } from '@/game/engine/state';
import { drawCatfish } from '@/game/render/catfish';
import { drawFest } from '@/game/render/festivals';
import { drawSprite } from '@/game/render/sprite';
import {
  CAT,
  DOG,
  DUCK,
  FROG,
  GRANDPA,
  GRANNY,
  GULL,
  HEDGE,
  NEIGHBOUR,
  PIGEON,
  ROACH,
  ROACHF,
  SQUIRREL,
} from '@/game/sprites/creatures';
import { DECO } from '@/game/sprites/deco';
import { FOOD_IMAGES } from '@/game/sprites/food';
import {
  ACORN,
  BEER,
  DROP,
  FUSE,
  JAW,
  KEFIR,
  LAMP,
  NOTE_BLUE,
  NOTE_GOLD,
  PLATE,
  POOP,
  SPRAT,
  ZINA,
} from '@/game/sprites/items';
import { HINTD, HINTU, RIDE_OBSTACLES_GLOW } from '@/game/sprites/ride';

export function drawEnts() {
  drawFest();
  if (catfishActive()) drawCatfish(boss);
  drawInter();
  if (level.shopX !== undefined) {
    const X = level.shopX - 20,
      Y = GROUND_ROW * TILE - 44;
    drawSprite(ZINA, X + 14, Y + 12);
    if (nearShop() && !game.shop)
      drawText(
        '▲ Киоск',
        Math.round(level.shopX - camera.x),
        Math.round(Y - camera.y - 12 + Math.sin(game.tick / 10)),
        PAL.y,
        'center',
        8,
      );
  }
  for (const e of entities) {
    const t = e.t || 0;
    if (e.k === 'C') {
      const b = Math.sin(t / 12) * 1.5;
      drawSprite(SPRAT, e.x, e.y + b);
      if ((t + e.x) % 50 < 4) {
        ctx.fillStyle = PAL.w;
        ctx.fillRect(Math.round(e.x - camera.x + 7), Math.round(e.y - camera.y + b), 1, 1);
      }
    } else if (e.k === 'H') drawSprite(KEFIR, e.x, e.y + Math.sin(t / 10));
    else if (e.k === 'P') drawSprite(BEER, e.x, e.y + (e.fall ? 0 : Math.sin(t / 10)));
    else if (e.k === 'frog') drawSprite(FROG[e.onG ? 0 : 1], e.x, e.y, e.dir < 0);
    else if (e.k === 'F') {
      const b = Math.sin(t / 9) * 2;
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = PAL.y;
      ctx.fillRect(Math.round(e.x - camera.x - 2), Math.round(e.y - camera.y + b - 2), 17, 14);
      ctx.globalAlpha = 1;
      drawSprite(FOOD_IMAGES[e.f], e.x, e.y + b);
    } else if (e.k === 'K') {
      drawSprite(CAT[e.on ? 1 : 0], e.x, e.y, e.on && Math.floor(t / 40) % 2);
      if (e.on && t % 80 < 40) {
        ctx.fillStyle = PAL.r;
        ctx.fillRect(Math.round(e.x - camera.x + 5), Math.round(e.y - camera.y - 5), 3, 2);
      }
    } else if (e.k === 'E') {
      const X = e.x,
        Y = e.y;
      drawSprite(DECO.kdoor, X, Y);
      const l = level.door || 'ВЫХОД';
      drawText(l, Math.round(X - camera.x + 15), Math.round(Y - camera.y + 10), PAL.k, 'center', 5, false);
      if (Math.floor(game.tick / 20) % 2) {
        drawText('▼', Math.round(X - camera.x + 15), Math.round(Y - camera.y - 12), PAL.y, 'center', 8);
      }
    } else if (e.k === 'r' && e.spiky) drawSprite(HEDGE[Math.floor(t / 8) % 2], e.x, e.y, e.vx > 0);
    else if (e.k === 'q') drawSprite(SQUIRREL[e.th > 0 ? 1 : Math.floor(t / 30) % 2], e.x, e.y, e.dir < 0);
    else if (e.k === 'r') {
      if (e.sq) drawSprite(ROACHF, e.x, e.y);
      else {
        ctx.save();
        if (e.fly) {
          ctx.translate(0, 0);
        }
        drawSprite(ROACH[Math.floor(t / 6) % 2], e.x, e.y, e.vx > 0);
        ctx.restore();
      }
    } else if (e.k === 'd') {
      const f =
        e.st === 'charge' || e.flee ? (Math.floor(t / 4) % 2) + 1 : e.st === 'walk' ? (Math.floor(t / 10) % 2) + 1 : 0;
      drawSprite(DOG[f], e.x - 1, e.y, e.dir > 0);
      if (e.st === 'pant' && t % 20 < 10) {
        ctx.fillStyle = '#e86a8a';
        ctx.fillRect(Math.round(e.x - camera.x + (e.dir > 0 ? 16 : 1)), Math.round(e.y - camera.y + 8), 2, 3);
      }
    } else if (e.k === 'p') {
      if (e.gull) {
        drawSprite(GULL[Math.floor(t / (e.sw === 1 ? 4 : 7)) % 2], e.x, e.y, e.dir < 0);
        if (e.steal && e.sw === 2) drawSprite(SPRAT, e.x + 3, e.y + 11);
      } else drawSprite(PIGEON[Math.floor(t / 7) % 2], e.x, e.y, e.dir > 0);
    } else if (e.k === 'g') {
      const f = e.flee ? (Math.floor(t / 5) % 2 ? 1 : 0) : e.stun > 0 ? 1 : e.th > 0 ? 2 : 0;
      drawSprite(GRANNY[f], e.x - 1, e.y, e.dir > 0);
      if (e.stun > 0 && t % 30 < 15)
        drawText('z', Math.round(e.x - camera.x + 12), Math.round(e.y - camera.y - 8), PAL.c, 'left', 8);
    } else if (isBoss(e) && e.k === 'V') drawCount(e);
    else if (e.k === 'U') {
      drawSprite(
        DUCK[e.st === 'run' ? Math.floor(t / 4) % 2 : 0],
        e.x,
        e.y + (e.st === 'sit' && t % 60 < 8 ? 1 : 0),
        e.dir < 0,
      );
      if (e.has) drawSprite(FOOD_IMAGES[e.food], e.x + (e.dir < 0 ? -10 : 13), e.y - 1);
    } else if (e.k === 'A') drawAmp(e);
    else if (e.k === 'D') drawSprite(GRANDPA[e.ok && t % 24 < 12 ? 1 : 0], e.x, e.y);
    else if (e.k === 'J') drawSprite(JAW, e.x, e.y + (t % 30 < 5 ? -2 : 0));
    else if (e.k === 'O') {
      if (e.tp === 'wash' && !e.fly) {
        const X = Math.round(e.x - camera.x),
          Y = Math.round(e.y - camera.y),
          b = Math.round(e.gy - camera.y);
        for (const q of [X - 7, X + 42]) {
          ctx.fillStyle = PAL.k;
          ctx.fillRect(q - 1, Y - 6, 6, b - Y + 6);
          for (let i = Y - 5, n = 0; i < b; i += 6, n++) {
            ctx.fillStyle = n % 2 ? PAL.w : PAL.r;
            ctx.fillRect(q, i, 4, Math.min(6, b - i));
          }
        }
        ctx.fillStyle = PAL.w;
        ctx.fillRect(X - 4, Y, 48, 1);
      }
      drawSprite(RIDE_OBSTACLES_GLOW[e.tp], e.x - 2, e.y - 2);
      if (!e.fly && e.x > player.x)
        drawSprite(e.tp === 'wash' ? HINTD : HINTU, e.x + e.w / 2 - 8, e.y - 20 + Math.sin(game.tick / 9) * 1.5);
    } else if (e.k === 'Z') {
      if (e.inv > 0 && e.inv % 6 < 3) continue;
      const im =
        e.st === 'stun' || e.st === 'dead'
          ? NEIGHBOUR.stun
          : e.st === 'dash' || e.st === 'wind'
            ? NEIGHBOUR.ang
            : NEIGHBOUR.walk;
      const sh = e.st === 'wind' ? random(-1, 1) : 0;
      drawSprite(im, e.x - 2 + sh, e.y, e.dir < 0);
      if (e.st === 'stun') {
        for (let i = 0; i < 3; i++) {
          const a = game.tick / 8 + i * 2.1;
          ctx.fillStyle = PAL.y;
          ctx.fillRect(
            Math.round(e.x - camera.x + 10 + Math.cos(a) * 10),
            Math.round(e.y - camera.y - 4 + Math.sin(a) * 3),
            2,
            2,
          );
        }
      }
    }
  }
  if (level.springX !== undefined) {
    const X = Math.round(level.springX - camera.x),
      Y = Math.round(level.springY - camera.y);
    if (X > -10 && X < VIEW_W + 10) {
      const len = Math.round(GROUND_ROW * TILE - level.springY) - 1;
      for (let i = 0; i < len; i++) {
        ctx.fillStyle = (i + Math.floor(game.tick / 3)) % 3 ? '#9ad0f0' : '#e0f4ff';
        ctx.fillRect(X, Y + i, 1, 1);
      }
      if (game.tick % 6 < 3) {
        ctx.fillStyle = '#e8f8ff';
        ctx.fillRect(X - 2, Y + len, 2, 1);
        ctx.fillRect(X + 1, Y + len - 1, 2, 1);
      }
    }
  }
  for (const s of shots) {
    if (s.k === 'note') drawSprite(s.pro ? NOTE_BLUE : NOTE_GOLD, s.x, s.y + Math.sin(s.t / 3) * 1.5);
    else if (s.k === 'drop') drawSprite(DROP, s.x, s.y);
    else if (s.k === 'poop') drawSprite(POOP, s.x, s.y);
    else if (s.k === 'fuse') drawSprite(FUSE[Math.floor(s.t / 5) % 2], s.x, s.y);
    else if (s.k === 'acorn') drawSprite(ACORN, s.x, s.y);
    else if (s.k === 'plate') drawSprite(PLATE[Math.floor(s.t / 4) % 2], s.x, s.y);
    else if (s.k === 'lamp') drawSprite(LAMP, s.x - 2, s.y - 1);
  }
}
