import { SFX, playMusic } from '@/game/core/audio';
import { translate } from '@/game/core/i18n';
import { save, store } from '@/game/core/save';
import { pressed } from '@/game/engine/input';
import { gameOnTable } from '@/game/engine/progress';
import { game } from '@/game/engine/state';
import { ENDINGS } from '@/game/levels/dialogues';
import { LEVEL_FOOD } from '@/game/levels/index';

export function startEnding() {
  const tot = gameOnTable(),
    k = tot >= 21 ? 2 : tot >= 10 ? 1 : 0;
  store.ends[k] = 1;
  save();
  game.mode = 'end';
  game.tick = 0;
  game.end = {
    k,
    tot,
    i: 0,
    c: 0,
    w: 0,
    card: 0,
    food: LEVEL_FOOD.flatMap((f, i) => f.slice(0, store.best[i]?.food ?? 0)),
  };
  playMusic(ENDINGS[k].mus);
}
export function updateEnding() {
  const e = game.end,
    ok = pressed.ok || pressed.a;
  if (e.card) {
    if (game.tick > 30 && ok) {
      game.mode = 'title';
      game.tick = 0;
      game.menuIndex = 0;
      playMusic('title');
    }
    return;
  }
  const line = translate(ENDINGS[e.k].b[e.i][1]);
  if (e.c < line.length) {
    e.c += 0.6;
    if (game.tick % 3 === 0) SFX.talk();
    if (ok && game.tick > 15) e.c = line.length;
  } else {
    e.w++;
    if (ok || e.w > 260) {
      e.i++;
      e.c = 0;
      e.w = 0;
      if (e.i >= ENDINGS[e.k].b.length) {
        e.i--;
        e.c = 999;
        e.card = 1;
        game.tick = 0;
        SFX.grow();
      }
    }
  }
}
