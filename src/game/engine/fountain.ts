import { SFX, tone } from '@/game/core/audio';
import { GROUND_ROW, TILE, VIEW_W, ctx } from '@/game/core/canvas';
import { translate } from '@/game/core/i18n';
import { clamp, random } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { save, store } from '@/game/core/save';
import { drawText } from '@/game/core/text';
import { AMP_PICKUP_TICKS, giveAmp } from '@/game/engine/amps';
import { popup, puff } from '@/game/engine/effects';
import { activeThought, think } from '@/game/engine/facts';
import { pressed } from '@/game/engine/input';
import { season } from '@/game/engine/season';
import { aptX, nearApt, sprats } from '@/game/engine/shop';
import { camera, game, level, particles, player, stats } from '@/game/engine/state';
import { SPRAT } from '@/game/sprites/items';

/* ---------- фонтан-ладья: пять шпрот — пять вёсел ---------- */
const OARS = [
  [362, 582, 408, 775],
  [446, 582, 506, 783],
  [530, 582, 600, 783],
  [606, 578, 715, 765],
  [660, 573, 792, 748],
].map((q) => q.map((v, i) => Math.round((v - (i % 2 ? 16 : 24)) * 0.07 - 0.5) + 1));
const GREETINGS = ['Labdien!', 'Здравствуйте!', 'Добры дзень!', 'Dzień dobry!', 'Шолом!'];
const PEOPLES = ['латыши', 'русские', 'белорусы', 'поляки', 'евреи'];
const fountainX = () => 68 * TILE;
const fountainY = () => Math.round(9.06 * TILE) - 66;
export const nearFount = () =>
  !!level.fount && !player.dead && Math.abs(player.x + player.w / 2 - fountainX() - 35) < 34;
export function fountToss() {
  const f = level.fount;
  if (!f) return;
  pressed.u = 0;
  player.buf = 0;
  if (f.fly || f.boom) return;
  if (f.n >= 5) {
    SFX.bump();
    popup(fountainX() - 6, fountainY() - 14, 'Ладья уже плывёт!', PAL.c);
    return;
  }
  if (sprats() < 1) {
    SFX.bump();
    popup(fountainX() - 6, fountainY() - 14, 'Ни одной шпроты…', PAL.r);
    return;
  }
  if (store.purse > 0) store.purse--;
  else stats.spent = (stats.spent || 0) + 1;
  save();
  SFX.throw();
  player.atk = 10;
  const x0 = player.x + player.w / 2,
    y0 = player.y + 4;
  f.fly = { t: 0, x0, y0, x1: fountainX() + 22 + f.n * 8, y1: GROUND_ROW * TILE - 5 };
}
export function updateFountain() {
  const f = level.fount;
  if (!f) return;
  const ice = season === 3;
  if (f.fly && ++f.fly.t >= 32) {
    const q = f.fly;
    f.fly = null;
    if (ice) {
      SFX.bump();
      puff(q.x1, q.y1, 8, '#f4faff', 1.4, 1.4);
    } else {
      SFX.splash();
      puff(q.x1, q.y1, 14, '#b4e8f0', 1.3, 2.2);
    }
    f.surge = 70;
    const i = f.n++;
    f.lit = 60;
    tone(392 * Math.pow(1.122, i * 2), 0.25, 'triangle', 0.25, 0, 0.12);
    popup(fountainX() + 35 - GREETINGS[i].length * 3, fountainY() - 12, GREETINGS[i], PAL.y);
    {
      const q = translate('Весло') + ' ' + f.n + ': ' + translate(PEOPLES[i]);
      popup(fountainX() + 35 - q.length * 3, fountainY() - 1, q, PAL.w);
    }
    if (f.n === 5) f.boom = 100;
  }
  if (f.surge > 0) {
    f.surge--;
    if (!ice && f.surge % 3 === 0)
      particles.push({
        x: fountainX() + [30, 40, 46, 52][f.surge % 4],
        y: GROUND_ROW * TILE - 18,
        vx: random(-0.5, 0.5),
        vy: random(-3.4, -2),
        t: random(26, 40),
        col: f.surge % 2 ? '#eefcff' : '#74c0d0',
        g: 0.13,
      });
  }
  if (f.lit > 0) f.lit--;
  if (f.boom > 0 && --f.boom === 20) {
    SFX.grow();
    player.hp = 3;
    stats.coins += 10;
    giveAmp(player.super ? 'mega' : 'str', AMP_PICKUP_TICKS);
    for (let i = 0; i < 26; i++)
      particles.push({
        x: fountainX() + 35 + random(-14, 14),
        y: fountainY() + 20,
        vx: random(-1.8, 1.8),
        vy: random(-4.2, -1.6),
        t: random(40, 70),
        col: i % 3 ? PAL.y : ice ? '#f4faff' : '#b4e8f0',
        s: i % 3 ? 3 : 2,
        g: 0.12,
      });
    popup(fountainX() - 19, fountainY() - 12, 'Все в одной лодке!', PAL.y);
    popup(fountainX() - 37, fountainY() - 1, '+10 шпрот, все сердечки', PAL.g);
    think(['Пять вёсел — и поплыли!', 'Вот это группа!'], 60);
  }
  if (
    !ice &&
    player.onG &&
    !player.dead &&
    Math.abs(player.vx) > 0.5 &&
    game.tick % 7 === 0 &&
    player.x + player.w / 2 > fountainX() + 3 &&
    player.x + player.w / 2 < fountainX() + 67 &&
    player.y + player.h > GROUND_ROW * TILE - 3
  )
    for (let i = 0; i < 3; i++)
      particles.push({
        x: player.x + player.w / 2 + random(-3, 3),
        y: GROUND_ROW * TILE - 3,
        vx: random(-0.8, 0.8),
        vy: random(-1.6, -0.6),
        t: random(10, 18),
        col: '#b4e8f0',
        g: 0.12,
      });
}
export function drawInter() {
  if (level.fount) {
    const f = level.fount,
      X = fountainX() - Math.round(camera.x),
      Y = fountainY() - Math.round(camera.y);
    if (X > -90 && X < VIEW_W + 20) {
      for (let i = 0; i < f.n; i++) {
        const [x0, y0, x1, y1] = OARS[i],
          n = y1 - y0,
          sw = f.n >= 5 ? Math.round(Math.sin(game.tick / 9 + i * 0.5) * 1.4) : 0;
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + ((x1 - x0) * k) / n + (sw * k) / n),
            bl = k >= n - 4;
          ctx.fillStyle = f.lit > 0 && i === f.n - 1 && f.lit % 10 < 5 ? '#ffffff' : bl ? '#ffd24a' : '#ffe9a0';
          ctx.fillRect(X + x - (bl ? 1 : 0), Y + y0 + k, bl ? 3 : 1, 1);
        }
      }
      if (f.fly) {
        const q = f.fly,
          t = q.t / 32;
        ctx.drawImage(
          SPRAT,
          Math.round(q.x0 + (q.x1 - q.x0) * t - camera.x - 5),
          Math.round(q.y0 + (q.y1 - q.y0) * t - Math.sin(t * Math.PI) * 34 - camera.y - 3),
        );
      }
      if (nearFount() && !f.fly && !f.boom && !(f.surge > 10) && f.n < 5 && !game.shop && !game.dialog) {
        const b = Math.round(Math.sin(game.tick / 10));
        drawText('▲ Бросить шпроту', clamp(X + 35, 70, VIEW_W - 70), Y - 14 + b, PAL.y, 'center', 8);
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = PAL.k;
          ctx.fillRect(X + 14 + i * 9, Y - 4, 7, 5);
          ctx.fillStyle = i < f.n ? PAL.y : '#6a5a8a';
          ctx.fillRect(X + 15 + i * 9, Y - 3, 5, 3);
        }
      }
    }
  }
  if (nearApt() && !game.shop && !game.dialog) {
    const X = aptX(),
      gy = GROUND_ROW * TILE - Math.round(camera.y);
    ctx.fillStyle = Math.floor(game.tick / 16) % 2 ? '#fff0b8' : PAL.y;
    ctx.fillRect(X - 6, gy - 24, 1, 24);
    ctx.fillRect(X + 5, gy - 24, 1, 24);
    ctx.fillRect(X - 6, gy - 25, 12, 1);
    drawText(
      '▲ Аптека',
      clamp(X, 40, VIEW_W - 40),
      gy - (level.aptW || (activeThought && activeThought.d <= 0) ? 64 : 46) + Math.round(Math.sin(game.tick / 10)),
      PAL.y,
      'center',
      8,
    );
  }
  if (player.shield && !player.dead) {
    const x = Math.round(player.x + player.w / 2 - camera.x),
      y = Math.round(player.y + player.h / 2 - camera.y);
    ctx.fillStyle = '#ffb45a';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + game.tick / 30;
      ctx.fillRect(Math.round(x + Math.cos(a) * 13), Math.round(y + Math.sin(a) * 15), i % 2 ? 2 : 1, i % 2 ? 2 : 1);
    }
  }
  if (player.fishT > 0 && Math.abs(player.vx) > 1.5 && game.tick % 4 === 0)
    particles.push({
      x: player.x + 5 - player.dir * 6,
      y: player.y + random(6, 18),
      vx: -player.dir * 0.3,
      vy: 0,
      t: 12,
      col: '#ffd24a',
      g: 0,
    });
}
