import { SFX } from '@/game/core/audio';
import { VIEW_W, ctx } from '@/game/core/canvas';
import { translate } from '@/game/core/i18n';
import { clamp } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { save, store } from '@/game/core/save';
import { balanceLines, drawText, textWidth } from '@/game/core/text';
import { popup } from '@/game/engine/effects';
import { camera, game, level, player } from '@/game/engine/state';
import type { Fact } from '@/game/types';

/* ---------- табличка с фактом и мысли Варлея ---------- */
export let activeFact: { f: Fact; t: number } | null = null;
/** l — строки, t — сколько кадров показывать, d — через сколько появится. */
export let activeThought: { l: string[]; t: number; d: number } | null = null;
export function think(l: string[], delay = 0) {
  activeThought = { l, t: 230, d: delay };
}
export function updateFacts() {
  const p = player;
  if (level.facts)
    for (const f of level.facts) {
      const d = Math.abs(p.x + p.w / 2 - f.x);
      if (!f.done && d < (f.r || 24) && (p.onG || level.ride) && (!f.when || f.when())) {
        f.done = 1;
        {
          const id = game.levelIndex + '-' + level.facts.indexOf(f);
          if (!store.al[id]) {
            store.al[id] = 1;
            save();
            popup(p.x - 20, p.y - 16, translate('+ в альбом'), PAL.g);
          }
        }
        activeFact = { f, t: level.ride ? 230 : 560 };
        SFX.bump();
        if (f.q) think(f.q, f.d === undefined ? 90 : f.d);
      } else if (f.done === 1 && d > 100 && !level.ride) {
        f.done = 0;
        if (activeFact && activeFact.f === f) activeFact.t = Math.min(activeFact.t, 20);
      }
    }
  if (activeFact && --activeFact.t <= 0) activeFact = null;
  if (activeThought) {
    if (activeThought.d > 0) activeThought.d--;
    else if (--activeThought.t <= 0) activeThought = null;
  }
}
export function drawFact() {
  if (activeThought && activeThought.d <= 0 && !player.dead && !game.dialog && !game.shop) {
    const q = activeThought,
      QL = balanceLines(q.l, 6, 116);
    const w = Math.ceil(Math.max(...QL.map((l) => textWidth(l, 6)))) + 10,
      h = QL.length * 9 + 5,
      x = Math.round(clamp(player.x + player.w / 2 - camera.x - w / 2, 4, VIEW_W - w - 4)),
      y = Math.round(Math.max(22, player.y - camera.y - h - (level.ride ? 14 : 9))),
      c = Math.round(clamp(player.x + player.w / 2 - camera.x, x + 6, x + w - 6));
    ctx.globalAlpha = Math.min(1, q.t / 16);
    ctx.fillStyle = PAL.k;
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = PAL.w;
    ctx.fillRect(x, y, w, h);
    ctx.fillRect(c - 2, y + h, 5, 2);
    ctx.fillRect(c - 1, y + h + 2, 3, 2);
    ctx.fillRect(c, y + h + 4, 1, 1);
    QL.forEach((l, i) => drawText(l, x + w / 2, y + 4 + i * 9, '#2a2140', 'center', 6, false));
    ctx.globalAlpha = 1;
  }
}
export function setActiveFact(value: typeof activeFact) {
  activeFact = value;
}
export function setActiveThought(value: typeof activeThought) {
  activeThought = value;
}
