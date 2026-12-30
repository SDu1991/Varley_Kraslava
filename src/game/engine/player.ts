import { SFX, noise, tone } from '@/game/core/audio';
import { GROUND_ROW, TILE } from '@/game/core/canvas';
import { clamp, pickOne, random } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { hasMegaphone, hasString } from '@/game/engine/amps';
import { bossHit, isBoss } from '@/game/engine/bossCommon';
import { catfishActive, catfishSpit, resetCatfish } from '@/game/engine/catfishBoss';
import { dust, popup, puff } from '@/game/engine/effects';
import { kill } from '@/game/engine/entities';
import { updateFacts } from '@/game/engine/facts';
import { fountToss, nearFount, updateFountain } from '@/game/engine/fountain';
import { keys, pressed } from '@/game/engine/input';
import { collide, isSolid, tileAt } from '@/game/engine/physics';
import { updateRide } from '@/game/engine/ride';
import { nearApt, nearShop, openApt, openShop } from '@/game/engine/shop';
import {
  boss,
  burpWaves,
  checkpoint,
  entities,
  level,
  movers,
  particles,
  player,
  setShake,
  setShots,
  shots,
  stats,
} from '@/game/engine/state';

function burpBlast() {
  const p = player,
    cx = p.x + p.w / 2,
    cy = p.y + p.h / 2,
    R = hasMegaphone() ? 165 : 90;
  p.cd = 50;
  p.atk = 22;
  if (hasMegaphone()) {
    p.megT = 26;
    tone(48, 0.8, 'square', 0.16, 0.6);
    burpWaves.push({ x: cx, y: cy, r: 12, R });
  }
  setShake(10);
  SFX.burp();
  tone(70, 0.6, 'sawtooth', 0.35, 0.5);
  noise(0.5, 0.3, 250);
  popup(p.x - 14, p.y - 16, pickOne(['БУУУРП!', 'ЫЫЫК!', 'БЛЯЯРП!']), '#9ad040');
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2,
      s = random(1.5, 3.2) * (hasMegaphone() ? 1.7 : 1);
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s * 0.7,
      t: random(24, 40),
      col: i % 3 ? '#9ad040' : '#c8e880',
      s: 3,
      g: 0,
    });
  }
  for (const e of entities) {
    if (!e.en) continue;
    const d = Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy);
    if (d > R) continue;
    if (isBoss(e)) bossHit(e, 2);
    else if (e.granny) {
      e.en = 0;
      e.flee = 1;
      e.stun = 0;
      e.vx = (e.x > cx ? 1 : -1) * 2.6;
      e.dir = Math.sign(e.vx);
      popup(e.x - 16, e.y - 10, pickOne(['Ой, батюшки! Фу-у!', 'Хулиган! Не дыши на меня!', 'Караул, газы!']), PAL.c);
    } else kill(e, 'note');
  }
  for (const s of shots) if (!s.pl && Math.hypot(s.x - cx, s.y - cy) < R) s.t = 0;
  for (const e of entities)
    if (e.k === 'C' && Math.hypot(e.x - cx, e.y - cy) < R * 0.7) {
      e.x += (cx - e.x) * 0.5;
      e.y += (cy - e.y) * 0.5;
    }
}
export function grow() {
  const p = player;
  SFX.grow();
  if (p.crouch) {
    p.y -= 20 - p.h;
    p.h = 20;
    p.crouch = 0;
  }
  if (p.big && p.super) {
    stats.coins += 3;
    popup(p.x - 10, p.y - 10, 'Ещё пивка! +3', PAL.y);
    return;
  }
  if (p.big) {
    p.super = 1;
    p.growT = 50;
    setShake(6);
    popup(p.x - 40, p.y - 14, 'Варлей вошёл в раж! Вместо аккорда — отрыжка!', PAL.y);
    return;
  }
  p.big = 1;
  p.x -= 2;
  p.y -= 9;
  p.w = 14;
  p.h = 29;
  p.growT = 40;
  p.burp = random(300, 600);
  popup(p.x - 24, p.y - 12, 'Варлей вымахал!', PAL.y);
}
function shrink() {
  const p = player;
  if (!p.big) return;
  if (p.crouch) {
    p.y -= 29 - p.h;
    p.h = 29;
    p.crouch = 0;
  }
  p.big = 0;
  p.x += 2;
  p.y += 9;
  p.w = 10;
  p.h = 20;
  p.growT = 30;
  SFX.shrink();
}
export function hurt() {
  if (player.inv > 0 || player.dead) return;
  if (player.shield) {
    player.shield = 0;
    player.inv = 100;
    player.vy = -3;
    player.vx = -player.dir * 2;
    SFX.bump();
    puff(player.x + 5, player.y + 10, 12, '#ffb45a', 1.6);
    popup(player.x - 34, player.y - 12, 'Витаминка спасла!', PAL.y);
    return;
  }
  if (player.super) {
    player.super = 0;
    player.inv = 100;
    player.vy = -3;
    player.vx = -player.dir * 2;
    SFX.shrink();
    popup(player.x - 10, player.y - 12, 'Отпустило…', PAL.c);
    return;
  }
  if (player.big) {
    shrink();
    player.inv = 100;
    player.vy = -3;
    player.vx = -player.dir * 2;
    popup(player.x - 10, player.y - 12, 'Протрезвел!', PAL.c);
    return;
  }
  player.hp--;
  player.inv = 90;
  SFX.hurt();
  player.vy = -3.5;
  player.vx = -player.dir * 2.2;
  puff(player.x + 5, player.y + 10, 8, PAL.r);
  if (player.hp <= 0) die();
}
export function die(fall = false) {
  if (player.dead) return;
  player.dead = 60;
  stats.deaths++;
  if (fall) {
    SFX.splash();
    puff(player.x + 5, Math.min(player.y, 190), 14, PAL.c, 1.5, 2);
  } else {
    SFX.hurt();
    player.vy = -5;
  }
}
function respawn() {
  player.big = 0;
  player.super = 0;
  player.w = 10;
  player.h = 20;
  player.crouch = 0;
  player.drop = 0;
  player.climb = 0;
  player.x = checkpoint.x;
  player.y = checkpoint.y;
  player.vx = player.vy = 0;
  player.hp = 3;
  player.dead = 0;
  player.inv = 90;
  if (level.ride) {
    player.w = 30;
    player.h = 38;
    player.y = checkpoint.y - 18;
    player.vx = 1;
  }
  if (catfishActive()) resetCatfish();
  else if (boss) {
    boss.hp = boss.max;
    boss.st = boss.k === 'V' ? 'float' : 'walk';
    boss.t = 0;
    boss.x = 14 * TILE;
    boss.y = boss.k === 'V' ? 60 : 7 * TILE - 14;
    boss.lm = [];
    boss.a = 1;
    setShots([]);
  }
}
export function updatePlayer() {
  const p = player;
  if (p.dead) {
    p.dead--;
    p.vy += 0.3;
    p.y += p.vy;
    if (p.dead <= 0) respawn();
    return;
  }
  if (level.ride) {
    updateFacts();
    updateRide(p);
    return;
  }
  if (nearShop()) {
    if (!level.shopHi) {
      level.shopHi = 1;
      popup((level.shopX ?? 0) - 34, GROUND_ROW * TILE - 66, 'Шпроты принимаем!', PAL.c);
    }
    if (pressed.u && p.onG) {
      openShop();
      return;
    }
  }
  if (p.fishT > 0 && --p.fishT === 0) {
    SFX.shrink();
    popup(p.x - 24, p.y - 12, 'Жир кончился!', PAL.r);
  }
  updateFountain();
  if (pressed.u && p.onG) {
    if (nearFount()) fountToss();
    else if (nearApt()) {
      openApt();
      return;
    }
  }
  const lc = Math.floor((p.x + p.w / 2) / TILE),
    onLad = () => {
      for (let y = Math.floor((p.y + 2) / TILE); y <= Math.floor((p.y + p.h - 2) / TILE); y++)
        if (tileAt(lc, y) === '|') return true;
      return false;
    },
    ladBelow = tileAt(lc, Math.floor((p.y + p.h + 2) / TILE)) === '|';
  if (keys.l || keys.r || keys.j || keys.a || keys.u || keys.d) p.idle = 0;
  else p.idle = (p.idle || 0) + 1;
  if (level.springX !== undefined && p.onG && !p.climb && Math.abs(p.x + p.w / 2 - level.springX) < 16) {
    if (p.idle === 60) popup(p.x - 10, p.y - 12, 'Родник! Постою…', PAL.c);
    if (p.idle === 150) {
      p.drinkT = 60;
      SFX.item();
      for (let i = 0; i < 3; i++) tone(520 - i * 60, 0.08, 'sine', 0.2, 0.6, i * 0.15);
      const was = p.hp;
      p.hp = 3;
      popup(
        p.x - 30,
        p.y - 14,
        pickOne(['Ах, родниковая! Холоднючая!', 'Буль-буль… Вот это вода!', 'Краславская минералка!']) +
          (p.hp > was ? ' +♥' : ''),
        PAL.c,
      );
      for (let i = 0; i < 10; i++)
        particles.push({
          x: level.springX,
          y: level.springY + 8,
          vx: random(-0.8, 0.8),
          vy: random(-1.6, -0.4),
          t: random(14, 24),
          col: '#b0e0ff',
          g: 0.1,
        });
      p.idle = -400;
    }
  }
  if (p.drinkT > 0) p.drinkT--;
  updateFacts();
  if (p.idle === 420) {
    p.atk = 30;
    SFX.chord();
    popup(
      p.x - 20,
      p.y - 12,
      pickOne([
        'Квартирник сам себя не соберёт!',
        'Петрович, держись!',
        'Где мои шпроты?',
        'Эх, сейчас бы холодца…',
        'Это рок, детка!',
      ]),
      PAL.w,
    );
    p.idle = 200;
  }
  if (p.big) {
    p.burp -= 1;
    if (p.burp <= 0) {
      p.burp = random(p.super ? 300 : 500, p.super ? 500 : 900);
      SFX.burp();
      popup(p.x, p.y - 12, pickOne(['Ык!', 'Ик!', 'Пардон…']), PAL.w);
    }
  }
  if (p.megT > 0) p.megT--;
  if (p.growT > 0) p.growT--;
  if (!p.climb && ((keys.u && onLad()) || (keys.d && (onLad() || ladBelow) && p.onG))) {
    p.climb = 1;
    p.vx = 0;
    p.vy = 0;
    p.x = lc * TILE + 8 - p.w / 2;
    if (!onLad()) p.y += 3;
  }
  if (p.climb) {
    const sp = 1.3;
    p.vy = keys.u ? -sp : keys.d ? sp : 0;
    p.vx = 0;
    if (keys.u || keys.d) p.run += 0.12;
    if (pressed.j) {
      p.climb = 0;
      p.vy = -4.6;
      SFX.jump();
    } else if ((keys.l || keys.r) && !keys.u && !keys.d) {
      p.climb = 0;
      p.dir = keys.l ? -1 : 1;
      p.vx = p.dir * 1.2;
    } else {
      collide(p, 0, p.vy, true);
      if (!onLad()) {
        p.climb = 0;
        if (p.vy < 0) {
          const ty = Math.floor((p.y + p.h) / TILE);
          p.y = ty * TILE - p.h + 0;
          p.vy = 0;
        }
      } else if (p.onG && keys.d) p.climb = 0;
      p.onG = false;
      p.coy = 0;
    }
    if (p.climb) {
      if (p.inv > 0) p.inv--;
      if (p.cd > 0) p.cd--;
      return;
    }
  }
  if (p.drop > 0) p.drop--;
  const FH = p.big ? 29 : 20,
    CH = p.big ? 15 : 13;
  if (keys.d && p.onG && !p.crouch && !ladBelow && !onLad()) {
    p.crouch = 1;
    p.y += p.h - CH;
    p.h = CH;
  }
  if (p.crouch && !(keys.d && p.onG)) {
    const dy = FH - p.h;
    let free = true;
    const x0 = Math.floor(p.x / TILE),
      x1 = Math.floor((p.x + p.w - 1) / TILE),
      yy = Math.floor((p.y - dy) / TILE);
    for (let x = x0; x <= x1; x++) if (isSolid(tileAt(x, yy))) free = false;
    if (free) {
      p.y -= dy;
      p.h = FH;
      p.crouch = 0;
    }
  }
  if (p.crouch && pressed.j && p.onG && (p.under === '=' || p.under === '|')) {
    p.drop = 10;
    p.y += 2;
    p.onG = false;
    pressed.j = 0;
    p.coy = 0;
  }
  const slip = p.onG && p.under === 's';
  const acc = p.onG ? (slip ? 0.06 : 0.28) : 0.2,
    fr = p.onG ? (slip ? 0.015 : 0.32) : 0.06,
    max = p.fishT > 0 ? 2.4 : 1.9;
  if (keys.l && !keys.r) {
    p.vx -= acc;
    p.dir = -1;
  } else if (keys.r && !keys.l) {
    p.vx += acc;
    p.dir = 1;
  } else {
    if (Math.abs(p.vx) <= fr) p.vx = 0;
    else p.vx -= Math.sign(p.vx) * fr;
  }
  p.vx = clamp(p.vx, -(slip ? 2.6 : max), slip ? 2.6 : max);
  if (p.crouch) p.vx = clamp(p.vx, -0.7, 0.7);
  if (p.inv > 60) p.vx *= 0.98;
  if (p.onG) p.coy = 6;
  else if (p.coy > 0) p.coy--;
  if (pressed.j || (pressed.u && !onLad())) p.buf = 7;
  else if (p.buf > 0) p.buf--;
  if (p.buf > 0 && p.coy > 0 && p.crouch) {
    const dy = FH - p.h;
    let free = true;
    const x0 = Math.floor(p.x / TILE),
      x1 = Math.floor((p.x + p.w - 1) / TILE),
      yy = Math.floor((p.y - dy) / TILE);
    for (let x = x0; x <= x1; x++) if (isSolid(tileAt(x, yy))) free = false;
    if (free) {
      p.y -= dy;
      p.h = FH;
      p.crouch = 0;
    } else p.buf = 0;
  }
  if (p.buf > 0 && p.coy > 0) {
    p.vy = p.fishT > 0 ? -6.2 : -5.7;
    p.buf = 0;
    p.coy = 0;
    p.onG = false;
    p.mov = null;
    SFX.jump();
    dust(p.x + 5, p.y + p.h, 4);
  }
  if (!keys.j && !keys.u && p.vy < -2.2) p.vy = -2.2;
  p.vy = Math.min(p.vy + 0.34, 6);
  if (pressed.a && p.cd <= 0 && p.super) {
    burpBlast();
  } else if (pressed.a && p.cd <= 0) {
    p.cd = 22;
    p.atk = 14;
    SFX.chord();
    shots.push({
      x: p.x + (p.dir > 0 ? 12 : -9),
      y: p.y + 6,
      vx: 3.6 * p.dir,
      vy: 0,
      t: hasString() ? 54 : 30,
      k: 'note',
      pro: hasString(),
      pl: 1,
      w: 7,
      h: 9,
    });
    shots.push({
      x: p.x + (p.dir > 0 ? 10 : -7),
      y: p.y + 2,
      vx: 3.2 * p.dir,
      vy: -0.35,
      t: hasString() ? 40 : 22,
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
  let mdx = 0,
    mdy = 0;
  if (p.mov) {
    mdx = p.mov.dx;
    mdy = p.mov.dy;
  }
  const wasG = p.onG;
  collide(p, p.vx + mdx, p.vy + mdy, true);
  if (!wasG && p.onG) dust(p.x + 5, p.y + p.h, 3);
  p.mov = null;
  for (const m of movers) {
    if (
      !p.drop &&
      p.vy >= 0 &&
      p.x + p.w > m.x &&
      p.x < m.x + m.w &&
      p.y + p.h >= m.y - 1 &&
      p.y + p.h <= m.y + 6 &&
      p.y + p.h - p.vy - mdy <= m.y + 2
    ) {
      p.y = m.y - p.h;
      p.vy = 0;
      p.onG = true;
      p.mov = m;
      p.under = '=';
    }
  }
  if (p.onG && p.under === 'T') {
    p.vy = -8.6;
    p.onG = false;
    SFX.spring();
    puff(p.x + 5, p.y + p.h, 6, '#ff7a9a', 1, 0.5);
  }
  const cx0 = Math.floor(p.x / TILE),
    cx1 = Math.floor((p.x + p.w - 1) / TILE),
    cy0 = Math.floor((p.y + 4) / TILE),
    cy1 = Math.floor((p.y + p.h - 1) / TILE);
  for (let y = cy0; y <= cy1; y++)
    for (let x = cx0; x <= cx1; x++) {
      const c = tileAt(x, y);
      if (c === '^' && p.y + p.h > y * TILE + 8) hurt();
      if (c === '~' && p.y + p.h > y * TILE + 6 && !p.dead && !catfishSpit()) die(true);
    }
  if (p.y > 12 * TILE + 10) die(true);
  if (p.onG && Math.abs(p.vx) > 0.2) p.run += Math.abs(p.vx) * 0.09;
  else if (p.onG) p.run = 0;
}
