import { SFX } from '@/game/core/audio';
import { pickOne } from '@/game/core/math';
import { save, store } from '@/game/core/save';
import { pressed } from '@/game/engine/input';
import { nextLevel } from '@/game/engine/levelFlow';
import { QUESTIONS } from '@/game/engine/quizData';
import { game } from '@/game/engine/state';

export function startQuiz(l: number) {
  const all = Object.keys(QUESTIONS).filter((k) => +k.split('-')[0] === l);
  if (!all.length) return false;
  const a = all.filter((k) => store.al[k] && !store.qz[k]),
    b = all.filter((k) => !store.qz[k]),
    c = all.filter((k) => store.al[k]),
    id = pickOne(a.length ? a : b.length ? b : c.length ? c : all),
    o = [1, 2, 3];
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [o[i], o[j]] = [o[j], o[i]];
  }
  game.mode = 'quiz';
  game.tick = 0;
  game.quiz = { id, o, sel: 0, done: 0 };
  return true;
}
export function quizPick(i: number) {
  const q = game.quiz;
  if (q.done || game.tick < 20) return;
  q.sel = i;
  q.done = 1;
  game.tick = 0;
  if (q.o[i] === 1) {
    q.ok = 1;
    store.qz[q.id] = 1;
    store.purse += 5;
    save();
    SFX.item();
  } else SFX.shrink();
}
export function stepQuiz() {
  const q = game.quiz;
  if (q.done) {
    if (game.tick > 30 && (pressed.ok || pressed.a)) nextLevel();
    return;
  }
  if (pressed.u && !pressed.j) {
    q.sel = (q.sel + 2) % 3;
    SFX.bump();
    return;
  }
  if (pressed.d) {
    q.sel = (q.sel + 1) % 3;
    SFX.bump();
  }
  if (pressed.ok || pressed.a) quizPick(q.sel);
}
