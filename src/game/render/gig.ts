import { VIEW_H, VIEW_W, ctx } from '@/game/core/canvas';
import { translate } from '@/game/core/i18n';
import { clamp, noise2 } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { store } from '@/game/core/save';
import { drawBox, drawText } from '@/game/core/text';
import { GIG_COLORS, GIG_HIT_Y, GIG_X } from '@/game/engine/gig';
import { GIG_LEAD, GIG_STEP } from '@/game/engine/gigSong';
import { game } from '@/game/engine/state';
import { CATFISH, TUB } from '@/game/sprites/catfish';
import { COUNT } from '@/game/sprites/count';
import { CAT, GRANNY, NEIGHBOUR, PETROVICH } from '@/game/sprites/creatures';
import { DRUM_KIT, FANS, ROCKERS, STAGE_AMP } from '@/game/sprites/rockers';
import { VARLEY } from '@/game/sprites/varley';
import type { Flag, Sprite } from '@/game/types';

export function drawGig() {
  const g = game.gig,
    t = game.tick,
    R = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    },
    play = g.st === 'play',
    ex = g.ex / 100,
    bt = play ? (((g.t / GIG_STEP / 2) % 1) + 1) % 1 : (t / 34) % 1,
    pump = play ? Math.max(0, 1 - bt * 2.2) : 0,
    put = (im: Sprite, x: number, y: number, fl?: Flag) =>
      ctx.drawImage(fl ? im.f || im : im, Math.round(x), Math.round(y));
  R(0, 0, VIEW_W, VIEW_H, '#1a1028');
  for (let y = 0; y < 126; y += 8)
    for (let x = -16; x < VIEW_W; x += 16)
      R(x + ((y / 8) % 2) * 8, y, 15, 7, noise2(x, y) > 0.8 ? '#33203f' : '#2a1a38');
  /* прожекторы */
  const spotlights: [number, string][] = [
    [24, '#ff5a5a'],
    [84, '#5ab0ff'],
    [236, '#ffd25a'],
    [296, '#8aff8a'],
  ];
  spotlights.forEach(([x, c], i) => {
    const a = Math.sin(t / 38 + i * 1.7) * 26;
    ctx.globalAlpha = (0.1 + ex * 0.12) * (0.7 + pump * 0.6);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 3, 6);
    ctx.lineTo(x + 3, 6);
    ctx.lineTo(x + a + 26, 132);
    ctx.lineTo(x + a - 26, 132);
    ctx.fill();
    ctx.globalAlpha = 1;
    R(x - 5, 0, 10, 7, PAL.k);
    R(x - 3, 5, 6, 2, c);
  });
  for (const x of [10, 216]) {
    R(x, 24, 94, 20, PAL.k);
    R(x + 1, 25, 92, 18, '#8a2020');
  }
  drawText('ВАРЛЕЙ', 57, 29, PAL.y, 'center', 10);
  drawText('РОК', 263, 29, PAL.y, 'center', 10);
  /* сцена */
  R(0, 126, VIEW_W, 24, '#6a4024');
  R(0, 126, VIEW_W, 2, '#a06a3a');
  for (let x = 0; x < VIEW_W; x += 20) R(x, 128, 1, 22, '#4a2a18');
  const hop = (i: number, a: number) =>
    play ? Math.abs(Math.sin((g.t / GIG_STEP / 2) * Math.PI + i)) * a * (0.4 + ex) : Math.sin(t / 20 + i) > 0 ? 1 : 0;
  put(STAGE_AMP, 2, 92);
  put(ROCKERS[0], 30, 108 - hop(0, 3));
  {
    const y = 108 - hop(1, 3);
    put(play && g.fl.some((q) => q > 2) ? VARLEY.atk : VARLEY.idle[Math.floor(t / 40) % 2], 70, y);
  }
  put(ROCKERS[1], 240, 96 - hop(2, 2));
  put(DRUM_KIT, 226, 100);
  put(ROCKERS[2], 216, 109 - hop(0.8, 3), 1);
  put(PETROVICH, 286, 90 - (play ? pump * 2 : 0));
  put(CAT[Math.floor(t / 40) % 2], 292, 79 - (play ? pump * 2 : 0));
  if (!g.reh) {
    if (store.best[3]) {
      ctx.globalAlpha = 0.8;
      put(COUNT.fl[Math.floor(t / 14) % 2], 272, 50 + Math.sin(t / 20) * 4, 1);
      ctx.globalAlpha = 1;
    }
  }
  if (!g.reh && store.som) {
    const y = play ? Math.abs(Math.sin((g.t / GIG_STEP / 2) * Math.PI)) * 2 : 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 90, 58, 43);
    ctx.clip();
    ctx.translate(26, 124 - y);
    ctx.rotate(-0.5);
    ctx.drawImage(g.fb.t > 10 ? CATFISH.o : CATFISH.n, -36, -6);
    ctx.restore();
    put(TUB, 1, 131);
  }
  /* зрители */
  R(0, 150, VIEW_W, 30, '#120b20');
  const n = g.crowd,
    half = Math.ceil(n / 2);
  for (let s = 0; s < 2; s++)
    for (let i = 0; i < (s ? n - half : half); i++) {
      const row = i % 2,
        k = i >> 1,
        cw = 106 / Math.ceil((s ? n - half : half) / 2),
        x = (s ? 211 : 0) + k * cw + (row * cw) / 2 + Math.max(0, (cw - 16) / 4),
        v = (i * 3 + s * 2) % 5,
        up = ex > 0.55 && (i + Math.floor(t / 50)) % 3 < (ex > 0.8 ? 2 : 1),
        y = (row ? 160 : 150) - hop(i * 0.4, 3 + ex * 2);
      if (x > 306 || (!s && x > 95)) continue;
      put(FANS[v][up ? 1 : 0], x, y);
    }
  if (!g.reh) {
    put(GRANNY[play && Math.floor(t / 10) % 2 ? 2 : 0], 52, 126 - hop(1.3, 3));
    if (store.best[9]) put(NEIGHBOUR.walk, 200 - -2, 122 - hop(0.3, 1), 1);
  }
  /* гриф */
  R(110, 0, 100, VIEW_H, PAL.k);
  R(112, 0, 96, VIEW_H, '#2a1c1ce8');
  for (let i = 0; i < 4; i++) {
    const y = (i * GIG_STEP * 4 * 1.4 + (play ? g.t * 1.4 : 0)) % (GIG_STEP * 16 * 1.4);
    if (y < VIEW_H) R(112, y, 96, 1, '#5a4438');
  }
  GIG_X.forEach((x, l) => {
    R(x - 13, 0, 26, VIEW_H, g.fl[l] > 0 ? GIG_COLORS[l] + '40' : '#00000030');
    R(x, 0, 1, VIEW_H, '#c8c8d8');
  });
  R(112, GIG_HIT_Y - 1, 96, 3, '#f4ecd8');
  GIG_X.forEach((x, l) => {
    const d = g.fl[l] > 0 ? 2 : 0;
    R(x - 11, GIG_HIT_Y - 6 + d, 23, 12, PAL.k);
    R(x - 10, GIG_HIT_Y - 5 + d, 21, 10, GIG_COLORS[l]);
    R(x - 8, GIG_HIT_Y - 3 + d, 17, 6, g.fl[l] > 0 ? '#fff' : '#1a1028');
    drawText(['◀', '▲', '▶'][l], x + 1, GIG_HIT_Y + 11, GIG_COLORS[l], 'center', 8, false);
  });
  if (play)
    for (const q of g.N) {
      if (q.s === 1 || !q.h) continue;
      const y = GIG_HIT_Y - (q.i * GIG_STEP - g.t) * 1.4;
      if (y < -10 || y > VIEW_H) continue;
      const c = q.s === 2 ? '#5a5078' : GIG_COLORS[q.l],
        x = GIG_X[q.l];
      R(x - 10, y - 4, 21, 9, PAL.k);
      R(x - 9, y - 3, 19, 7, c);
      R(x - 9, y - 3, 19, 2, '#ffffff70');
      R(x - 2, y - 1, 5, 3, '#fff');
    }
  for (const q of g.pop) R(q.x, q.y, 2, 2, q.c);
  if (play) {
    if (g.fb.t > 0) drawText(g.fb.text, 160, 118 - (26 - g.fb.t) * 0.4, g.fb.col, 'center', 8);
    if (g.t < 0) {
      const c = Math.ceil(-g.t / GIG_STEP / 2);
      drawText(String(c), 160, 60, PAL.y, 'center', 24);
    }
    drawBox(6, 8, 72, 7, '#3a1010');
    R(6, 8, 72 * ex, 7, ex > 0.7 ? PAL.g : ex > 0.35 ? PAL.y : PAL.r);
    drawText('Зал', 82, 7, PAL.w, 'left', 6);
    if (g.str > 3) drawText(translate('Серия') + ' ' + g.str, 314, 7, PAL.y, 'right', 8);
    R(110, 0, Math.max(0, 100 * clamp(g.t / (GIG_LEAD.length * GIG_STEP), 0, 1)), 2, PAL.y);
  }
}
