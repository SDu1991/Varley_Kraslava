import { SFX, audioInit } from '@/game/core/audio';
import { LANGS, langIndex, setLangIndex } from '@/game/core/i18n';
import { save, store } from '@/game/core/save';
import { clearPressed, pressed } from '@/game/engine/input';
import { game } from '@/game/engine/state';

/* ---------- выбор языка ---------- */
let langBack: 'season' | 'title' = 'season';
export function openLang() {
  if (game.mode !== 'title' && game.mode !== 'season') return;
  langBack = game.mode;
  game.mode = 'lang';
  game.tick = 0;
  clearPressed();
}
function setLang(i: number) {
  setLangIndex(i);
  store.lang = LANGS[i].code;
  save();
}
export function pickLang(i = langIndex) {
  audioInit();
  SFX.item();
  setLang(i);
  game.mode = langBack;
  game.tick = 0;
  pressed.ok = 0;
}
export function stepLang() {
  let n = langIndex;
  if (pressed.u) n = (langIndex + 7) % 8;
  if (pressed.d || pressed.a) n = (langIndex + 1) % 8;
  if (pressed.l && langIndex > 3) n = langIndex - 4;
  if (pressed.r && langIndex < 4) n = langIndex + 4;
  if (n !== langIndex) {
    setLangIndex(n);
    SFX.coin();
  }
  if (pressed.ok && !pressed.u && game.tick > 20) pickLang();
}
