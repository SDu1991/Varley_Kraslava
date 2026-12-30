import { createBoss, createEntity } from '@/game/engine/factory';
import { SFX, playMusic } from '@/game/core/audio';
import { GROUND_ROW, TILE } from '@/game/core/canvas';
import { clamp, pickOne, random } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { save, store } from '@/game/core/save';
import { popup, puff } from '@/game/engine/effects';
import { keys } from '@/game/engine/input';
import { hurt } from '@/game/engine/player';
import {
  boss,
  entities,
  game,
  level,
  movers,
  player,
  setBoss,
  setCheckpoint,
  setEntities,
  setShake,
  setShots,
  shots,
} from '@/game/engine/state';
import { WATER_LINE, splash } from '@/game/engine/water';
import type { Boss } from '@/game/types';

export const catfishActive = () => boss?.k === 'Y';
export function updateArena() {
  const p = player;
  if (level.arena === undefined) return;
  const A = level.arena * TILE;
  if (!level.arDone && !boss && !p.dead && p.onG && p.x > A + 22) {
    setCheckpoint({ x: A - 28, y: GROUND_ROW * TILE - 22 });
    const catfish = createBoss({ k: 'Y', x: A + 190, y: WATER_LINE + 14, w: 44, h: 20, hp: 14, name: 'СОМ СТЕПАНЫЧ' });
    setBoss(catfish);
    entities.push(catfish);
    keys.l = keys.r = 0;
    p.vx = 0;
    playMusic('boss');
    SFX.boss();
    setShake(6);
    splash(A + 214, 26, 2.4);
    if (!level.met)
      game.dialog = {
        lines: [
          ['Сом', 'Буль… Кто мне тут рыбу распугивает?'],
          ['Варлей', 'Ого, вот это рыбина! Ты кто такой?'],
          ['Сом', 'Степаныч я. Тридцать лет в этой яме живу. Плоты топлю!'],
          ['Варлей', 'А у меня гости через час. Выныривай — сыграем!'],
        ],
        i: 0,
        c: 0,
      };
    level.met = 1;
  }
  if (catfishActive() && !p.dead) {
    p.x = clamp(p.x, A + 2, A + 318 - p.w);
  }
}
export function resetCatfish() {
  setEntities(entities.filter((e) => e !== boss));
  setBoss(null);
  setShots([]);
  for (const m of movers) {
    m.sk = 0;
    m.sh = 0;
  }
  playMusic('river');
}
/* упал в воду во время боя: сом выплёвывает обратно */
export function catfishSpit() {
  const p = player;
  if (level.arena === undefined || p.x < level.arena * TILE || !(catfishActive() || level.arDone)) return false;
  if (p.vy < 0 || p.dead) return true;
  splash(p.x + 5, 16, 1.8);
  SFX.splash();
  if (catfishActive() && boss?.st !== 'dead' && boss?.st !== 'intro') {
    if (p.inv <= 0) {
      hurt();
      popup(p.x - 20, p.y - 18, 'Тьфу, бородатый!', PAL.y);
    }
  }
  if (!p.dead) {
    p.vy = -7.4;
    p.y = WATER_LINE - p.h - 2;
    p.onG = false;
    p.mov = null;
  }
  return true;
}
export function updateCatfish(b: Boss) {
  const A = (level.arena ?? 0) * TILE,
    X0 = A + 4 * TILE + 2,
    X1 = A + 16 * TILE - 2,
    hard = b.hp <= b.max / 2,
    go = (s: string) => {
      b.st = s;
      b.t = 0;
    },
    mid = b.x + b.w / 2,
    tx = clamp(player.x + 5 - b.w / 2, X0, X1 - b.w);
  if (b.inv > 0) b.inv--;
  const deep = WATER_LINE + 13;
  if (b.st === 'intro') {
    b.y = WATER_LINE - 14 + Math.sin(b.t / 14) * 2;
    b.x = clamp(b.x, X0, X1 - b.w);
    if (!game.dialog) go('swim');
    return;
  }
  if (b.st === 'swim') {
    b.y += (deep - b.y) * 0.12;
    if (b.t === 1) {
      b.dir = Math.random() < 0.5 ? -1 : 1;
      b.dur = hard ? 60 : 95;
    }
    b.x += b.dir * (hard ? 2.6 : 1.9);
    if (b.x < X0) {
      b.x = X0;
      b.dir = 1;
    }
    if (b.x > X1 - b.w) {
      b.x = X1 - b.w;
      b.dir = -1;
    }
    if (b.t % 7 === 0) puff(mid, WATER_LINE, 2, '#e8f8ff', 0.6, 1, 0.1);
    if (b.t > b.dur) {
      const o = ['leap', 'spit', 'ram', 'leap'].filter((q) => q !== b.last);
      b.last = pickOne(o);
      b.n = 0;
      go(b.last === 'leap' ? 'aim' : b.last);
    }
  } else if (b.st === 'aim') {
    b.y += (deep - b.y) * 0.2;
    const d = tx - b.x;
    b.x += clamp(d, -3.2, 3.2);
    if (Math.abs(d) > 3) b.dir = Math.sign(d);
    if (b.t % 3 === 0) puff(mid + random(-14, 14), WATER_LINE, 2, '#ffffff', 0.5, 1.6, 0.1);
    if (b.t > (hard ? 36 : 50)) {
      b.vy = hard ? -7 : -6.5;
      b.vx = clamp((tx - b.x) / 60, -1.6, 1.6);
      if (Math.abs(player.x - mid) > 8) b.dir = player.x > mid ? 1 : -1;
      b.y = WATER_LINE - 4;
      splash(mid, 22, 2.2);
      SFX.splash();
      SFX.boss();
      setShake(5);
      go('leap');
    }
  } else if (b.st === 'leap') {
    b.vy += 0.2;
    b.y += b.vy;
    b.x = clamp(b.x + b.vx, X0, X1 - b.w);
    if (b.vy > 0 && b.y > WATER_LINE - 2) {
      splash(mid, 28, 2.6);
      SFX.splash();
      setShake(8);
      popup(mid - 8, WATER_LINE - 26, 'Плюх!', PAL.c);
      if (b.stn) {
        b.stn = 0;
        go('stun');
      } else if (hard && b.n < 1) {
        b.n++;
        go('aim');
      } else go('swim');
    }
  } else if (b.st === 'spit') {
    if (b.t === 1) {
      b.tx = player.x < A + 160 ? X1 - b.w - 6 : X0 + 6;
    }
    if (b.t < 30) {
      b.y += (deep - b.y) * 0.2;
      b.x += (b.tx - b.x) * 0.14;
      b.dir = b.tx > b.x ? 1 : -1;
    } else {
      b.dir = player.x > mid ? 1 : -1;
      const up = b.t < 118 ? WATER_LINE - 17 : deep;
      b.y += (up - b.y) * 0.16;
      if (b.t === 56 || b.t === 88 || (hard && b.t === 72)) {
        SFX.throw();
        b.op = 16;
        const sx = b.dir > 0 ? b.x + b.w - 4 : b.x,
          d = player.x + 5 - sx;
        for (let i = 0; i < 3; i++)
          shots.push({
            x: sx,
            y: b.y + 4,
            vx: clamp(d / 52, -3.4, 3.4) * (0.78 + i * 0.22),
            vy: -3.6 - i * 0.35,
            t: 220,
            k: 'drop',
            w: 5,
            h: 6,
            g: 0.15,
          });
      }
      if (b.t > 136) go('swim');
    }
    if (b.op > 0) b.op--;
  } else if (b.st === 'ram') {
    const rs = movers.filter((m) => m.x > A && !m.sk);
    if (b.t === 1) {
      b.m =
        player.mov && rs.includes(player.mov)
          ? player.mov
          : rs.sort((a, c) => Math.abs(a.x - player.x) - Math.abs(c.x - player.x))[0];
      if (!b.m) {
        go('swim');
        return;
      }
    }
    const m = b.m;
    if (!m) {
      go('swim');
      return;
    }
    const gx = clamp(m.x + m.w / 2 - b.w / 2, X0, X1 - b.w);
    b.y += (deep - b.y) * 0.2;
    b.x += clamp(gx - b.x, -4, 4);
    if (b.t === 24) {
      popup(m.x - 14, WATER_LINE - 40, 'Держись за плот!', PAL.o);
      SFX.bump();
    }
    if (b.t > 24) {
      m.sh = 2;
      if (b.t % 4 === 0) puff(m.x + random(0, m.w), WATER_LINE, 2, '#ffffff', 0.5, 1.4, 0.1);
    }
    if (b.t > (hard ? 58 : 74)) {
      m.sk = 1;
      m.sh = 0;
      splash(m.x + m.w / 2, 26, 2.2);
      SFX.crash();
      setShake(8);
      if (player.mov === m && !player.dead) {
        player.vy = -7.2;
        player.y -= 3;
        player.onG = false;
        player.mov = null;
      }
      go('swim');
    }
  } else if (b.st === 'stun') {
    b.y += (WATER_LINE - 13 + Math.sin(b.t / 9) * 1.5 - b.y) * 0.2;
    if (b.t > (hard ? 80 : 110)) go('swim');
  } else if (b.st === 'dead') {
    b.y += (WATER_LINE - 12 + Math.sin(b.t / 14) * 2 - b.y) * 0.15;
    if (b.t === 50)
      game.dialog = {
        lines: [
          ['Сом', 'Хватит, хватит! В ушах звенит… а ушей-то у меня нет!'],
          ['Варлей', 'Без обид, Степаныч. Приходи на квартирник.'],
          ['Сом', 'Ванну налейте — приду.'],
        ],
        i: 0,
        c: 0,
        done: () => {
          b.st = 'bye';
          b.t = 0;
          b.dir = 1;
          level.arDone = 1;
          store.som = 1;
          store.purse += 10;
          save();
          popup(player.x - 40, player.y - 24, 'Сом сдался! +10 шпрот', PAL.y);
          entities.push(
            createEntity({ k: 'E', x: ((level.arena ?? 0) + 26) * TILE - 7, y: 8 * TILE - 32, w: 30, h: 48 }),
          );
          SFX.door();
          for (const m of movers) m.sk = m.sk ? Math.max(m.sk, 190) : 0;
          playMusic('river');
        },
      };
  } else if (b.st === 'bye') {
    b.y += b.t > 30 ? 0.5 : 0;
    if (b.t > 90) {
      b.dead = 1;
      setBoss(null);
      splash(mid, 12);
    }
  }
}
export function hitCatfish(b: Boss) {
  SFX.boss();
  if (b.hp <= 0) {
    b.hp = 0;
    b.en = 0;
    b.st = 'dead';
    b.t = 0;
    setShots([]);
    playMusic(null);
    splash(b.x + 22, 24, 2);
    return;
  }
  if (b.st === 'leap') {
    b.stn = 1;
    b.vy = Math.max(b.vy, 1.5);
    b.vx = 0;
  }
  popup(b.x, b.y - 12, pickOne(['По усам?!', 'Мой слух!']), PAL.y);
}
