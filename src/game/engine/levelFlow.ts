import { createBoss, createEntity, createPlayer } from '@/game/engine/factory';
import { SFX, audioInit, playMusic } from '@/game/core/audio';
import { TILE, VIEW_H, VIEW_W } from '@/game/core/canvas';
import { translate } from '@/game/core/i18n';
import { clamp, random } from '@/game/core/math';
import { save, store, type BestResult } from '@/game/core/save';
import type { SongName } from '@/game/core/songs';
import { setActiveFact, setActiveThought } from '@/game/engine/facts';
import { festPlace } from '@/game/engine/festivals';
import { openGig } from '@/game/engine/gig';
import { clearPressed } from '@/game/engine/input';
import {
  camera,
  carryOver,
  entities,
  game,
  level,
  levelStart,
  player,
  setBoss,
  setBurpWaves,
  setCarryOver,
  setCheckpoint,
  setEntities,
  setGrid,
  setLevel,
  setLevelStart,
  setMovers,
  setParticles,
  setPlayer,
  setPopups,
  setShots,
  setStats,
  stats,
} from '@/game/engine/state';
import { LEVEL_INTROS } from '@/game/levels/dialogues';
import { LEVELS } from '@/game/levels/index';
import { RIDE_OBSTACLES } from '@/game/sprites/ride';
import type { CarryOver, Theme } from '@/game/types';

/* заново: тот же уровень с тем же, с чем в него вошли */
export function restartLevel() {
  if (game.mode === 'gig') {
    openGig(game.gig.reh);
    return;
  }
  if (game.mode !== 'play' && game.mode !== 'clear') return;
  audioInit();
  const b = levelStart;
  if (!b) return;
  const back = game.mode === 'play';
  if (back && store.purse !== b.purse) {
    store.purse = b.purse;
    save();
  }
  clearPressed();
  game.paused = false;
  startLevel(game.levelIndex, false, b.carry);
  game.dialog = null;
  game.tick = 0;
  SFX.door();
}
/** У сада дворца и городка своей мелодии нет: там уровень называет её сам. */
const themeSong = (th: Theme): SongName => (th === 'garden' ? 'park' : th === 'town' ? 'ride' : th);
export const camX = (v: number) =>
  level.w * TILE <= VIEW_W ? (level.w * TILE - VIEW_W) / 2 : clamp(v, 0, level.w * TILE - VIEW_W);
export function startLevel(i: number, keepStats?: boolean, carry?: CarryOver | null) {
  setLevelStart({ carry: carry && Object.assign({}, carry), purse: store.purse });
  game.levelIndex = i;
  game.shop = null;
  setActiveFact(null);
  setActiveThought(null);
  setBurpWaves([]);
  setLevel(LEVELS[i]());
  festPlace();
  setGrid(level.g);
  setEntities([]);
  setParticles([]);
  setShots([]);
  setPopups([]);
  setBoss(null);
  setMovers(level.movers.map((m) => Object.assign({}, m, { px: m.x, py: m.y })));
  for (const e of level.ents) {
    const X = e.x * TILE,
      Y = e.y * TILE;
    if (e.k === 'C') entities.push(createEntity({ k: 'C', x: X + 3, y: Y + 5, w: 10, h: 7, t: Math.random() * 6 }));
    else if (e.k === 'F')
      entities.push(
        createEntity({ k: 'F', x: X + 1, y: Y + 4, w: 13, h: 10, f: level.food[e.f ?? 0], fi: e.f ?? 0, t: 0 }),
      );
    else if (e.k === 'H') entities.push(createEntity({ k: 'H', x: X + 4, y: Y + 2, w: 7, h: 13, t: 0 }));
    else if (e.k === 'K') entities.push(createEntity({ k: 'K', x: X + 1, y: Y + 4, w: 14, h: 12, on: false, t: 0 }));
    else if (e.k === 'E') entities.push(createEntity({ k: 'E', x: X - 7, y: Y - 32, w: 30, h: 48 }));
    else if (e.k === 'r')
      entities.push(
        createEntity(
          level.th === 'park' && !e.roach
            ? { k: 'r', x: X, y: Y + 6, w: 16, h: 10, vx: -0.3, hp: 1, en: 1, spiky: 1 }
            : { k: 'r', x: X, y: Y + 7, w: 16, h: 9, vx: -0.45, hp: 1, en: 1 },
        ),
      );
    else if (e.k === 'q')
      entities.push(createEntity({ k: 'q', x: X + 1, y: Y + 3, w: 14, h: 13, hp: 1, en: 1, t: 0, cd: 60, dir: -1 }));
    else if (e.k === 'd')
      entities.push(
        createEntity({
          k: 'd',
          x: X,
          y: Y + 2,
          w: 18,
          h: 14,
          vx: -0.3,
          vy: 0,
          hp: 1,
          en: 1,
          st: 'walk',
          t: 0,
          dir: -1,
        }),
      );
    else if (e.k === 'p')
      entities.push(
        createEntity({
          k: 'p',
          x: X,
          y: Y,
          w: 16,
          h: 11,
          ox: X,
          oy: Y,
          hp: 1,
          en: 1,
          t: Math.random() * 6,
          dir: -1,
          cd: 60,
          gull: true,
          sw: 0,
        }),
      );
    else if (e.k === 'g')
      entities.push(
        createEntity({ k: 'g', x: X, y: Y - 8, w: 16, h: 24, en: 1, granny: 1, t: 0, stun: 0, cd: 90, dir: -1 }),
      );
    else if (e.k === 'Z') {
      const z = createBoss({ k: 'Z', x: X, y: Y - 14, w: 20, h: 30, hp: 12, name: 'СОСЕД' });
      setBoss(z);
      entities.push(z);
    } else if (e.k === 'V') {
      const v = createBoss({ k: 'V', x: X, y: Y, w: 22, h: 30, hp: 12, name: 'ГРАФ' });
      setBoss(v);
      entities.push(v);
    } else if (e.k === 'U')
      entities.push(
        createEntity({
          k: 'U',
          x: X,
          y: Y + 2,
          w: 16,
          h: 13,
          hp: 1,
          en: 1,
          vx: 0,
          vy: 0,
          t: 0,
          st: 'sit',
          dir: -1,
          x0: (e.x0 ?? 0) * TILE,
          x1: (e.x1 ?? 0) * TILE,
          food: level.food[1],
        }),
      );
    else if (e.k === 'A')
      entities.push(createEntity({ k: 'A', x: X + 1, y: Y + 1, w: 14, h: 13, re: e.re, off: 0, t: 0 }));
    else if (e.k === 'D') entities.push(createEntity({ k: 'D', x: X + 7, y: Y - 8, w: 18, h: 24, t: 0 }));
    else if (e.k === 'J') entities.push(createEntity({ k: 'J', x: X + 2, y: Y + 5, w: 11, h: 8, t: 0 }));
    else if (e.k === 'O') {
      const tp = e.tp ?? 'cone',
        im = RIDE_OBSTACLES[tp],
        ws = tp === 'wash';
      entities.push(
        createEntity({
          k: 'O',
          tp,
          x: X,
          y: ws ? Y - 57 : Y - im.height + 2,
          w: im.width - 2,
          h: ws ? 27 : im.height - 3,
          gy: Y,
          hp: 1,
          en: 1,
          t: 0,
        }),
      );
    }
  }
  if (!level.boss) {
    const used: number[] = [];
    for (const q of level.ride ? [0.12, 0.42, 0.72] : [0.2, 0.5, 0.8]) {
      const c = entities
        .filter((e) => e.k === 'C' && !used.some((u) => Math.abs(u - e.x) < 160))
        .sort((a, b) => Math.abs(a.x - q * level.w * TILE) - Math.abs(b.x - q * level.w * TILE))[0];
      if (c) {
        used.push(c.x);
        Object.assign(c, { k: 'A', x: c.x - 2, y: c.y - 4, w: 14, h: 13, off: 0, t: 0 });
      }
    }
  }
  const sx = level.start[0] * TILE + 3,
    sy = level.start[1] * TILE - 4;
  setPlayer(createPlayer(sx, sy));
  player.strT = carry?.strT ?? 0;
  player.mgT = carry?.mgT ?? 0;
  if (carry && carry.big) {
    player.big = 1;
    player.x -= 2;
    player.y -= 9;
    player.w = 14;
    player.h = 29;
    player.super = carry.super ? 1 : 0;
    player.burp = random(300, 600);
  }
  if (level.ride) {
    level.keep = carry;
    player.big = player.super = 0;
    player.w = 30;
    player.h = 38;
    player.y = sy - 18;
  }
  setCheckpoint({ x: sx, y: sy });
  if (!keepStats)
    setStats({
      coins: 0,
      coinsMax: entities.filter((e) => e.k === 'C').length + Object.values(level.jars).filter((c) => c === 'C').length,
      food: [0, 0, 0],
      deaths: 0,
      t: 0,
    });
  camera.x = camX(player.x - VIEW_W / 2);
  camera.y = 12 * TILE - VIEW_H;
  game.mode = 'play';
  game.banner = 150;
  playMusic(level.mus ?? (level.boss === true ? 'boss' : themeSong(level.th)));
  level.sub =
    translate(level.boss === true ? 'Финал' : level.boss ? 'Босс' : level.ride ? 'Бонус' : 'Уровень') +
    (level.boss || level.ride ? '' : ' ' + (i + 1));
  game.dialog = { lines: LEVEL_INTROS[i], i: 0, c: 0 };
}
/* ---------- завершение уровня ---------- */
export function finishLevel() {
  game.mode = 'clear';
  setCarryOver(
    Object.assign(level.ride ? Object.assign({}, level.keep) : { big: player.big, super: player.super }, {
      strT: player.strT,
      mgT: player.mgT,
    }),
  );
  game.tick = 0;
  SFX.door();
  playMusic(null);
  const b: Partial<BestResult> = store.best[game.levelIndex] ?? {};
  const f = stats.food.reduce((a, c) => a + c, 0);
  store.best[game.levelIndex] = {
    coins: Math.max(b.coins || 0, stats.coins),
    food: Math.max(b.food || 0, f),
    time: Math.min(b.time || 1e9, stats.t),
  };
  store.purse += Math.max(0, stats.coins - (stats.spent || 0));
  store.unlocked = Math.max(store.unlocked, Math.min(LEVELS.length, game.levelIndex + 2));
  save();
}
export const nextLevel = () => {
  if (game.levelIndex + 1 < LEVELS.length) startLevel(game.levelIndex + 1, false, carryOver);
  else openGig(0);
};
