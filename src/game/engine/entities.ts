import { SFX } from '@/game/core/audio';
import { TILE, VIEW_W } from '@/game/core/canvas';
import { translate } from '@/game/core/i18n';
import { clamp, pickOne, random } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { updateAmpPickup } from '@/game/engine/amps';
import { bossHit, isBoss, isBossHidden } from '@/game/engine/bossCommon';
import { updateCatfish } from '@/game/engine/catfishBoss';
import { updateCount } from '@/game/engine/countBoss';
import { popup, puff } from '@/game/engine/effects';
import { keys } from '@/game/engine/input';
import { finishLevel } from '@/game/engine/levelFlow';
import { updateNeighbour } from '@/game/engine/neighbourBoss';
import { duckDrop, updateDuck, updateGrandpa } from '@/game/engine/parkLife';
import { collide, isSolid, overlaps, tileAt } from '@/game/engine/physics';
import { grow, hurt } from '@/game/engine/player';
import { RIDEHIT } from '@/game/engine/ride';
import {
  camera,
  entities,
  game,
  movers,
  player,
  setCheckpoint,
  setEntities,
  setShots,
  shots,
  stats,
} from '@/game/engine/state';
import { WATER_LINE, floatIt, isOffScreen, isOverWater, sinkOf, splash } from '@/game/engine/water';
import { FOOD_NAMES } from '@/game/sprites/food';
import type { Boss, Entity } from '@/game/types';

export function kill(e: Entity, how?: string) {
  if (e.granny) {
    e.stun = 200;
    popup(e.x, e.y - 6, 'Ой, ироды!', PAL.c);
    SFX.bump();
    return;
  }
  if (isBoss(e)) return;
  e.hp = 0;
  e.en = 0;
  if (e.k === 'U') {
    duckDrop(e);
    return;
  }
  if (e.k === 'O') {
    e.fly = 1;
    e.vy = -4;
    e.vx = player.vx + random(1, 2.4);
    SFX.crash();
    stats.coins++;
    popup(e.x, e.y - 8, 'Бдыщ! +1', PAL.y);
    return;
  }
  if (e.k === 'r') {
    if (e.spiky) {
      e.fly = 1;
      e.vy = -3;
      e.vx = player.dir * 2;
      popup(e.x, e.y - 6, 'Фыр-фыр!');
    } else {
      if (how === 'stomp') {
        e.sq = 40;
      } else {
        e.fly = 1;
        e.vy = -3;
        e.vx = player.dir * 1.5;
      }
      popup(e.x, e.y - 6, pickOne(['Хрусь!', 'Аркадий, нет!', 'Пшш…']));
    }
  } else if (e.k === 'q') {
    e.fly = 1;
    e.vy = -3;
    e.vx = player.dir * 1.5;
    popup(e.x, e.y - 6, 'Цок?!');
  } else if (e.k === 'd') {
    e.flee = 1;
    e.vx = (e.x > player.x ? 1 : -1) * 3.2;
    e.dir = Math.sign(e.vx);
    popup(e.x, e.y - 8, 'Скуль-скуль!');
  } else if (e.k === 'p') {
    e.fly = 1;
    e.vy = -1;
    e.vx = player.dir;
    popup(e.x, e.y - 6, e.gull ? 'Кья!' : 'Курлык!');
    puff(e.x + 7, e.y + 5, 10, '#c8c8d8');
  }
  SFX.stomp();
}
/** Варлей задел босса: сверху — ударил, сбоку — получил. */
function touchBoss(e: Boss, stomp: boolean) {
  if (e.st === 'intro' || e.st === 'dead' || isBossHidden(e)) return;
  const catfish = e.k === 'Y';
  if (stomp && e.st !== 'dash') {
    bossHit(e, catfish ? 2 : e.st === 'stun' ? 3 : 1);
    const bounce = keys.j ? -6 : -4.5;
    player.vy = catfish ? (keys.j ? -7 : -6) : bounce;
  } else if (e.k === 'Z' || (e.st !== 'stun' && e.inv <= 0)) hurt();
}
export function updateEntities() {
  for (const m of movers) {
    m.t += m.spd / 60;
    const k = (Math.sin(m.t * 2) + 1) / 2,
      nx = m.ax === 'x' ? m.ox + k * m.dist : m.ox,
      ny = m.ax === 'y' ? m.oy + k * m.dist : m.oy;
    const sk = sinkOf(m),
      yy = ny + sk + (m.sh ? Math.sin(game.tick * 1.3) * 2 : 0);
    m.dx = nx - m.x;
    m.dy = yy - m.y;
    m.x = nx;
    m.y = yy;
    m.dp = sk;
  }
  for (const e of entities) {
    e.t = (e.t || 0) + 1;
    if (e.k === 'C') {
      if (overlaps(player, e) && !player.dead) {
        e.dead = 1;
        stats.coins++;
        SFX.coin();
        puff(e.x + 5, e.y + 3, 5, PAL.y, 0.8);
      }
      continue;
    }
    if (e.k === 'frog') {
      e.vy = Math.min(e.vy + 0.3, 5);
      collide(e, e.onG ? 0 : e.dir * 1.3, e.vy);
      if (e.hx) e.dir = -e.dir;
      if (e.onG && e.t % 28 === 0) {
        e.vy = -3.2;
        e.onG = false;
      }
      if (isOverWater(e) && e.y + e.h > WATER_LINE) {
        e.y = WATER_LINE - e.h;
        e.vy = -3;
        splash(e.x + 5, 6);
      }
      if ((e.t > 420 && isOffScreen(e)) || e.y > 12 * TILE) e.dead = 1;
      continue;
    }
    if (e.k === 'P') {
      if (e.pop) {
        e.y -= 0.8;
        if (e.t > 16) {
          e.pop = 0;
          e.fall = 1;
          e.vx = (player.x < e.x ? 1 : -1) * 0.7;
          e.vy = -1;
        }
      } else if (e.fall) {
        e.vy = Math.min((e.vy || 0) + 0.3, 5);
        collide(e, e.vx, e.vy);
        if (e.hx) e.vx = -e.vx;
        if (e.onG && e.t > 60) e.vx *= 0.9;
        floatIt(e);
        if (e.y > 12 * TILE) e.dead = 1;
      }
      if (overlaps(player, e) && !player.dead) {
        e.dead = 1;
        grow();
      }
      continue;
    }
    if (e.k === 'H') {
      if (e.pop) {
        e.y -= 0.8;
        if (e.t > 16) {
          e.pop = 0;
          e.fall = 1;
          e.vx = (player.x < e.x ? 1 : -1) * 0.7;
          e.vy = -1;
        }
      } else if (e.fall) {
        e.vy = Math.min((e.vy || 0) + 0.3, 5);
        collide(e, e.vx, e.vy);
        if (e.hx) e.vx = -e.vx;
        if (e.onG && e.t > 60) e.vx *= 0.9;
        floatIt(e);
        if (e.y > 12 * TILE) e.dead = 1;
      }
      if (overlaps(player, e) && !player.dead) {
        e.dead = 1;
        if (player.hp < 3) {
          player.hp++;
          popup(e.x - 6, e.y - 6, 'Кефир! +1', PAL.c);
        } else {
          stats.coins += 3;
          popup(e.x - 6, e.y - 6, '+3', PAL.y);
        }
        SFX.item();
      }
      continue;
    }
    if (e.k === 'F') {
      if (overlaps(player, e) && !player.dead) {
        e.dead = 1;
        stats.food[e.fi] = 1;
        SFX.item();
        popup(e.x - 16, e.y - 8, translate(FOOD_NAMES[e.f]) + '!', PAL.y);
        puff(e.x + 6, e.y + 5, 12, PAL.y, 1.4);
      }
      continue;
    }
    if (e.k === 'K') {
      if (!e.on && overlaps(player, e)) {
        e.on = true;
        setCheckpoint({ x: e.x + 2, y: e.y - 8 });
        SFX.meow();
        popup(e.x - 4, e.y - 8, 'Мяу!', PAL.w);
      }
      continue;
    }
    if (e.k === 'E') {
      if (!player.dead && overlaps(player, e) && game.mode === 'play') finishLevel();
      continue;
    }
    if (e.k === 'U' && !e.fly) {
      updateDuck(e);
      continue;
    }
    if (e.k === 'A') {
      updateAmpPickup(e);
      continue;
    }
    if (e.k === 'D') {
      updateGrandpa(e);
      continue;
    }
    if (e.k === 'J') {
      if (overlaps(player, e) && !player.dead) {
        e.dead = 1;
        player.jaw = 1;
        SFX.item();
        popup(e.x - 20, e.y - 8, 'Щёлк! Чья-то челюсть!', PAL.y);
      }
      continue;
    }
    if (e.k === 'O' && !e.fly) {
      if (overlaps(player, e) && !player.dead && player.inv <= 0) {
        e.fly = 1;
        e.en = 0;
        e.vy = -3.6;
        e.vx = player.vx + 1;
        SFX.crash();
        popup(e.x - 10, e.y - 8, RIDEHIT[e.tp], PAL.r);
        hurt();
      }
      continue;
    }
    if (e.sq) {
      e.sq--;
      if (!e.sq) e.dead = 1;
      continue;
    }
    if (e.fly) {
      e.vy += 0.25;
      e.x += e.vx;
      e.y += e.vy;
      if (e.y > 220) e.dead = 1;
      continue;
    }
    if (e.flee) {
      e.x += e.vx;
      e.t2 = (e.t2 || 0) + 1;
      if (isOverWater(e) && e.t2 % 4 === 0) splash(e.x + e.w / 2, 3, 1);
      if ((e.t2 > 40 && isOffScreen(e)) || e.t2 > 500) e.dead = 1;
      continue;
    }
    if (e.k === 'r') {
      e.vy = Math.min(e.vy + 0.3, 5);
      collide(e, e.vx, e.vy);
      if (e.hx) {
        e.vx = -e.vx;
      } else if (e.onG) {
        const fx = Math.floor((e.vx > 0 ? e.x + e.w + 1 : e.x - 1) / TILE),
          fy = Math.floor((e.y + e.h + 2) / TILE);
        const c = tileAt(fx, fy);
        if (!isSolid(c) && c !== '=') e.vx = -e.vx;
      }
    } else if (e.k === 'd') {
      e.vy = Math.min(e.vy + 0.3, 5);
      const dx = player.x - e.x,
        near = Math.abs(dx) < 110 && Math.abs(player.y - e.y) < 40 && !player.dead;
      if (e.st === 'walk') {
        e.vx = 0.35 * e.dir;
        if (near && e.t > 40) {
          e.st = 'charge';
          e.t = 0;
          e.dir = Math.sign(dx) || 1;
          SFX.bark();
          popup(e.x, e.y - 8, 'Гав!', PAL.w);
        }
      } else if (e.st === 'charge') {
        e.vx = 2.5 * e.dir;
        if (e.t > 80) {
          e.st = 'pant';
          e.t = 0;
        }
      } else if (e.st === 'pant') {
        e.vx *= 0.85;
        if (e.t > 50) {
          e.st = 'walk';
          e.t = 0;
        }
      }
      collide(e, e.vx, e.vy);
      if (e.hx) {
        e.dir = -e.dir;
        if (e.st === 'charge') {
          e.st = 'pant';
          e.t = 0;
        }
      } else if (e.onG) {
        const fx = Math.floor((e.dir > 0 ? e.x + e.w + 1 : e.x - 1) / TILE),
          fy = Math.floor((e.y + e.h + 2) / TILE),
          c = tileAt(fx, fy);
        if (!isSolid(c) && c !== '=') {
          e.dir = -e.dir;
          if (e.st === 'charge') {
            e.st = 'pant';
            e.t = 0;
          }
          e.vx = 0;
        }
      }
    } else if (e.k === 'p' && e.gull && e.sw) {
      e.st2 = (e.st2 || 0) + 1;
      if (e.sw === 1) {
        const dx = player.x + 5 - (e.x + 8),
          dy = player.y + 6 - (e.y + 5),
          d = Math.hypot(dx, dy) || 1;
        e.x += (dx / d) * 2.3;
        e.y += (dy / d) * 2.3;
        e.dir = dx > 0 ? 1 : -1;
        if (e.st2 > 80) {
          e.sw = 2;
          e.st2 = 0;
        }
      } else {
        e.y -= 1.4;
        e.x += e.dir * 1.2;
        if (e.st2 > 60) {
          e.sw = 0;
          e.ox = e.x - Math.sin(e.t / 90) * 46;
        }
      }
    }
    /* чайки не пикируют — только какают, как голуби */ else if (e.k === 'p') {
      e.x = e.ox + Math.sin(e.t / 90) * 46;
      e.dir = Math.cos(e.t / 90) > 0 ? 1 : -1;
      e.y = e.oy + Math.sin(e.t / 14) * 5;
      if (e.cd > 0) e.cd--;
      if (e.cd <= 0 && Math.abs(player.x + 5 - (e.x + 7)) < 10 && player.y > e.y && !player.dead) {
        e.cd = 110;
        shots.push({ x: e.x + 6, y: e.y + 10, vx: 0, vy: 1, t: 200, k: 'poop', w: 4, h: 4, g: 0.12 });
        SFX.gull();
        popup(e.x, e.y - 6, pickOne(['Кья!', 'Кья-кья!', 'Хе-хе-хе!']), PAL.w);
      }
    } else if (e.k === 'q') {
      e.dir = player.x < e.x ? -1 : 1;
      if (e.cd > 0) e.cd--;
      const d = Math.abs(player.x - e.x);
      if (e.cd <= 0 && d < 150 && d > 8 && !player.dead) {
        e.cd = 130;
        e.th = 16;
        SFX.throw();
        const sp = clamp(d / 46, 1, 2.6);
        shots.push({ x: e.x + 6, y: e.y + 3, vx: e.dir * sp, vy: -2.6, t: 200, k: 'acorn', w: 5, h: 6, g: 0.18 });
        popup(e.x - 4, e.y - 8, pickOne(['Цок-цок!', 'Моё!', 'Цок!']), PAL.o);
      }
      if (e.th > 0) e.th--;
    } else if (e.k === 'g') {
      if (e.stun > 0) {
        e.stun--;
        continue;
      }
      e.dir = player.x < e.x ? -1 : 1;
      if (e.cd > 0) e.cd--;
      const d = Math.abs(player.x - e.x);
      if (e.cd <= 0 && d < 150 && d > 10 && !player.dead) {
        e.cd = 120;
        e.th = 20;
        SFX.throw();
        const sp = clamp(d / 50, 1.1, 2.4);
        for (let i = 0; i < 3; i++)
          shots.push({
            x: e.x + 8,
            y: e.y + 8,
            vx: e.dir * sp * (0.8 + i * 0.15),
            vy: -3.4 - i * 0.3,
            t: 200,
            k: 'drop',
            w: 5,
            h: 6,
            g: 0.2,
          });
        popup(e.x - 8, e.y - 8, pickOne(['Ходют тут!', 'Ироды!', 'Не топчи!']), PAL.c);
      }
      if (e.th > 0) e.th--;
    } else if (isBoss(e)) {
      if (e.k === 'Z') updateNeighbour(e);
      else if (e.k === 'V') updateCount(e);
      else updateCatfish(e);
    }
    // контакт с игроком
    if (e.en && !player.dead && overlaps(player, e)) {
      const stomp = player.vy > 0 && player.y + player.h - e.y < 9;
      if (e.gull && e.sw === 1 && !stomp) {
        e.sw = 2;
        e.st2 = 0;
        stats.coins = Math.max(0, stats.coins - 1);
        popup(e.x - 20, e.y - 10, 'Чайка стащила шпроту!', PAL.y);
        SFX.gull();
        e.steal = 1;
      } else if (isBoss(e)) {
        touchBoss(e, stomp);
      } else if (e.granny) {
        if (stomp) {
          player.vy = -5;
          popup(e.x, e.y - 8, 'Хулиган!', PAL.c);
          SFX.bump();
        } else if (e.stun <= 0) hurt();
      } else if (e.spiky && stomp) {
        player.vy = -4.5;
        popup(e.x - 10, e.y - 10, 'Ай! Колючий!', PAL.r);
        hurt();
      } else if (stomp) {
        kill(e, 'stomp');
        player.vy = keys.j ? -6.2 : -4.6;
      } else hurt();
    }
  }
  setEntities(entities.filter((e) => !e.dead));
  for (const s of shots) {
    s.t--;
    if (s.g) s.vy += s.g;
    s.x += s.vx;
    s.y += s.vy;
    if (s.pl) {
      for (const e of entities)
        if (
          e.en &&
          e.k !== 'C' &&
          overlaps(s, e) &&
          (e.hp || e.granny || isBoss(e)) &&
          !(isBoss(e) && isBossHidden(e))
        ) {
          if (isBoss(e)) bossHit(e, 1);
          else kill(e, 'note');
          s.t = 0;
          puff(s.x + 3, s.y + 4, 6, PAL.y);
          break;
        }
    } else if (!player.dead && overlaps(s, player)) {
      hurt();
      s.t = 0;
      puff(s.x, s.y, 6, s.k === 'drop' ? PAL.c : PAL.w);
    }
    const c = tileAt(Math.floor((s.x + 2) / TILE), Math.floor((s.y + 3) / TILE));
    if (isSolid(c) || c === '~') {
      if (!s.pl || s.vx !== 0) {
        puff(s.x + 2, s.y + 2, 4, s.k === 'drop' ? PAL.c : s.k === 'fuse' ? PAL.w : PAL.y);
      }
      s.t = 0;
    }
  }
  setShots(shots.filter((s) => s.t > 0 && s.x > camera.x - 40 && s.x < camera.x + VIEW_W + 40));
}
