import { createEntity } from '@/game/engine/factory';
import { SFX } from '@/game/core/audio';
import { TILE } from '@/game/core/canvas';
import { clamp, pickOne } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { save, store } from '@/game/core/save';
import { popup, puff } from '@/game/engine/effects';
import { kill } from '@/game/engine/entities';
import { think } from '@/game/engine/facts';
import { collide, overlaps } from '@/game/engine/physics';
import { entities, game, player } from '@/game/engine/state';
import type { Entity, Line } from '@/game/types';

export function updateDuck(e: Entity) {
  const d = player.x - e.x;
  e.vy = Math.min((e.vy || 0) + 0.3, 5);
  if (e.st === 'sit') {
    if (Math.abs(d) < 74 && Math.abs(player.y - e.y) < 60) {
      e.st = 'run';
      e.t = 0;
      e.dir = 1;
      e.has = 1;
      SFX.frog();
      popup(e.x - 10, e.y - 10, 'Кря! Моё!', PAL.y);
      const f = entities.find((q) => q.k === 'F' && q.f === e.food);
      if (f) f.dead = 1;
      think(['Эй! Верни яблоко,', 'водоплавающая!'], 30);
    }
  } else if (e.st === 'run') {
    const c = e.t % 130;
    e.vx = c < 95 ? 2.1 * e.dir : 0;
    if (c === 95) popup(e.x - 6, e.y - 8, 'Кря…', PAL.w);
    if (e.x < e.x0) {
      e.dir = 1;
      e.x = e.x0 + 1;
    }
    if (e.x > e.x1) {
      e.dir = -1;
      e.x = e.x1 - 1;
    }
    if (e.onG && c < 95 && Math.abs(d) < 34 && Math.sign(d) === e.dir) e.vy = -4.6;
    if (overlaps(player, e) && !player.dead && e.t > 20) kill(e, 'note');
  }
  if (!e.fly) collide(e, e.st === 'run' ? e.vx : 0, e.vy);
}
export function duckDrop(e: Entity) {
  e.fly = 1;
  e.vy = -3.4;
  e.vx = e.dir * 2.4;
  SFX.gull();
  popup(e.x - 8, e.y - 8, 'Кря-я-я!', PAL.w);
  if (e.has) {
    e.has = 0;
    const x = clamp(e.x, e.x0, e.x1);
    entities.push(createEntity({ k: 'F', x, y: 7 * TILE - 13, w: 13, h: 10, f: e.food, fi: 1, t: 0 }));
    popup(x - 14, e.y - 20, 'Бросила!', PAL.y);
  }
}
const DLG_DED: Line[] = [
  ['Дед', 'Шынок! Ты челюшть мою не видел?'],
  ['Варлей', 'Какую ещё челюсть, дед?'],
  ['Дед', 'Вштавную! Белка ушпёрла и на верхние дошки жатащила!'],
];
export function updateGrandpa(e: Entity) {
  if (
    player.dead ||
    !player.onG ||
    Math.abs(player.x + player.w / 2 - e.x - 9) > 24 ||
    Math.abs(player.y + player.h - e.y - e.h) > 12
  )
    return;
  if (player.jaw && !e.ok) {
    e.ok = 1;
    player.jaw = 0;
    game.dialog = {
      lines: [
        ['Дед', 'Щёлк! Щёлк! О, другое дело! Теперь и сухарь возьму.'],
        ['Дед', 'Держи, рокер, десять шпрот. Берёг на чёрный день.'],
      ],
      i: 0,
      c: 0,
      done: () => {
        store.purse += 10;
        store.ded = 1;
        player.hp = 3;
        save();
        SFX.item();
        popup(e.x - 34, e.y - 14, '+10 шпрот в кошелёк', PAL.y);
        puff(e.x + 9, e.y + 4, 14, PAL.y, 1.4);
      },
    };
  } else if (!e.met && !e.ok) {
    e.met = 1;
    game.dialog = { lines: DLG_DED, i: 0, c: 0 };
  } else if (e.met && !e.ok && e.t % 240 === 0)
    popup(e.x - 10, e.y - 10, pickOne(['Шамкаю тут один…', 'Ишши, шынок!', 'Каши бы…']), PAL.w);
}
