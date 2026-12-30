import { VIEW_W, ctx } from '@/game/core/canvas';
import { PAL } from '@/game/core/palette';
import { store } from '@/game/core/save';
import { drawText } from '@/game/core/text';
import { game } from '@/game/engine/state';
import { COUNT } from '@/game/sprites/count';
import { CAT, GRANDPA, GRANNY, NEIGHBOUR, PETROVICH } from '@/game/sprites/creatures';
import { FOOD_IMAGES } from '@/game/sprites/food';
import { NOTE_GOLD } from '@/game/sprites/items';
import { ROCKERS, SAD_ROCKERS } from '@/game/sprites/rockers';
import { VARLEY } from '@/game/sprites/varley';
import type { Flag, Sprite } from '@/game/types';

export function drawEnd() {
  const e = game.end,
    k = e.k,
    t = game.tick,
    R = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
  const wall = ['#6a6478', '#c89a5a', '#c8784a'][k],
    pat = ['#5a5468', '#a87a3a', '#a85a3a'][k];
  R(0, 0, VIEW_W, 128, wall);
  for (let y = 0; y < 128; y += 12)
    for (let x = 0; x < VIEW_W; x += 12) R(x + ((y / 12) % 2) * 6 + 4, y + 4, 4, 4, pat);
  R(0, 126, VIEW_W, 54, ['#4a4048', '#8a5a3a', '#7a3a2a'][k]);
  for (let x = 0; x < VIEW_W; x += 16) R(x, 126, 1, 54, '#00000030');
  /* окно */
  R(18, 60, 46, 40, PAL.w);
  R(21, 63, 40, 34, k === 0 ? '#3a4a5a' : '#1a1a3a');
  if (k === 0) for (let i = 0; i < 14; i++) R(21 + ((i * 17) % 40), 63 + ((i * 11 + t * 1.5) % 30), 1, 4, '#8aa8c0');
  else
    for (let i = 0; i < 8; i++)
      R(23 + ((i * 13) % 36), 65 + ((i * 7) % 26), 1, 1, (t + i * 20) % 80 < 60 ? '#ffe8a0' : '#5a5a7a');
  R(40, 63, 2, 34, PAL.w);
  R(21, 79, 40, 2, PAL.w);
  /* плакат */
  R(76, 62, 26, 34, '#1c1c24');
  R(78, 64, 22, 30, '#8a2020');
  ctx.drawImage(NOTE_GOLD, 86, 70);
  drawText('РОК', 89, 84, PAL.y, 'center', 6, false);
  /* лампа */
  R(160, 52, 1, 12, PAL.k);
  const lit = k || t % 97 > 9;
  R(155, 64, 11, 4, lit ? '#ffe8a0' : '#4a4a52');
  if (lit) {
    ctx.globalAlpha = k ? 0.12 : 0.06;
    ctx.fillStyle = '#ffe8a0';
    ctx.beginPath();
    ctx.moveTo(156, 68);
    ctx.lineTo(165, 68);
    ctx.lineTo(230, 128);
    ctx.lineTo(90, 128);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (k === 2)
    for (let x = 0; x < VIEW_W; x += 14) {
      const y = 54 + Math.round(Math.sin((x / 320) * Math.PI * 3) ** 2 * 7);
      R(x, y, 14, 1, '#2a1a1a');
      R(x + 5, y + 1, 4, 4, [PAL.r, PAL.y, PAL.g, PAL.c, PAL.o][(x / 14 + 35 + Math.floor(t / 18)) % 5]);
    }
  /* Петрович */
  const pet = k === 2 ? Math.abs(Math.sin(t / 9)) * 2 : 0;
  ctx.drawImage(PETROVICH, 276, 88 - pet);
  ctx.drawImage(CAT[Math.floor(t / 40) % 2], 282, 77 - pet);
  if (k === 0) {
    R(280, 111, 4, 1, '#e8e8e0');
    R(291, 111, 4, 1, '#e8e8e0');
  }
  /* гости: x, спрайт */
  const G = k === 2 ? ROCKERS : k === 1 ? ROCKERS : SAD_ROCKERS,
    hop = (i: number, a: number) =>
      k === 2 ? Math.abs(Math.sin(t / 8 + i)) * a : k === 1 ? (Math.sin(t / 16 + i) > 0 ? 1 : 0) : 0;
  const put = (im: Sprite, x: number, y: number, fl?: Flag) =>
    ctx.drawImage(fl ? im.f || im : im, Math.round(x), Math.round(y));
  const play = k && Math.floor(t / 14) % 2;
  if (k === 0) {
    put(G[0], 46, 104);
    put(G[2], 216, 104, 1);
    put(VARLEY.idle[Math.floor(t / 50) % 2], 118, 107);
    put(NEIGHBOUR.walk, 244, 98, 1);
  } else {
    put(G[0], 36, 104 - hop(0, 4));
    put(G[1], 76, 104 - hop(1, 5));
    put(G[2], k === 2 ? 176 : 192, 104 - hop(2, 4), 1);
    put(play ? VARLEY.atk : VARLEY.idle[0], 126, 107 - hop(3, 3));
    const gx = k === 2 ? 212 + Math.sin(t / 20) * 6 : 226;
    put(GRANNY[k === 2 && Math.floor(t / 10) % 2 ? 2 : 0], gx, 104 - hop(4, 6), k === 2 && Math.floor(t / 20) % 2);
    if (k === 2) {
      put(NEIGHBOUR.walk, 244, 99 - hop(5, 2), 1);
      R(243, 111 - hop(5, 2), 4, 5, '#e0f4ff');
      R(244, 116 - hop(5, 2), 2, 2, '#e0f4ff');
    }
    for (let i = 0; i < (k === 2 ? 5 : 2); i++) {
      const a = (t * 0.5 + i * 23) % 60;
      ctx.globalAlpha = 1 - a / 60;
      put(NOTE_GOLD, 140 + i * 9 + Math.sin(t / 12 + i) * 4, 104 - a * 0.7);
      ctx.globalAlpha = 1;
    }
  }
  if (k && store.best[3]) {
    ctx.globalAlpha = 0.8;
    put(COUNT.fl[Math.floor(t / 14) % 2], k === 2 ? 196 : 214, 56 + Math.sin(t / 20) * 4, 1);
    ctx.globalAlpha = 1;
  }
  if (k && store.ded) {
    put(GRANDPA[Math.floor(t / 12) % 2], k === 2 ? 2 : 12, 104 - hop(6, 2));
  }
  /* стол */
  const x0 = k === 0 ? 72 : k === 1 ? 46 : 22,
    x1 = k === 0 ? 208 : k === 1 ? 250 : 270,
    w = x1 - x0;
  R(x0, 124, w, 15, k === 2 ? '#f4f0e8' : k === 1 ? '#b07a4a' : '#8a6a4a');
  R(x0, 124, w, 1, '#ffffff60');
  R(x0, 139, w, k === 2 ? 16 : 4, k === 2 ? '#d83a3a' : '#6a4424');
  if (k === 2) {
    for (let x = x0; x < x1; x += 8) R(x, 139, 4, 16, '#f4f0e8');
    for (let x = x0; x < x1; x += 8) for (let y = 143; y < 155; y += 8) R(x, y, 8, 4, '#d83a3a60');
  } else {
    R(x0 + 6, 143, 5, 26, '#5a3a20');
    R(x1 - 11, 143, 5, 26, '#5a3a20');
  }
  if (k === 0) {
    const X = 152;
    R(X, 113, 16, 13, '#c8c8d0');
    R(X - 2, 115, 2, 6, '#c8c8d0');
    R(X + 16, 115, 5, 2, '#c8c8d0');
    R(X + 4, 110, 8, 3, '#a8a8b0');
    for (let i = 0; i < 3; i++)
      R(X + 6 + i * 3 + Math.sin(t / 14 + i) * 2, 105 - ((t / 3 + i * 5) % 14), 1, 2, '#ffffff70');
    for (let i = 0; i < 9; i++) {
      ctx.strokeStyle = '#e8b060';
      ctx.lineWidth = 1;
      ctx.strokeRect(80 + i * 7 + 0.5, 127 + (i % 2) * 2 + 0.5, 3, 3);
    }
  }
  const n = e.food.length,
    back = Math.ceil(n / 2);
  e.food.forEach((f, i) => {
    const b = i < back,
      m = b ? back : n - back,
      j = b ? i : i - back,
      st = Math.min(22, (w - 14) / m);
    const im = FOOD_IMAGES[f],
      x = (x0 + x1) / 2 + (j - (m - 1) / 2) * st - 6;
    if (k === 0) {
      put(im, x0 + 5 + i * 14.3, 130);
      return;
    }
    R(x - 1, b ? 127 : 136, 14, 2, '#00000030');
    put(im, x, (b ? 118 : 127) - (k === 2 ? Math.max(0, Math.sin(t / 8 + i)) * 1.5 : 0));
  });
  if (k === 2) {
    for (let i = 0; i < 34; i++)
      R(
        (i * 47 + Math.sin(t / 20 + i) * 8 + VIEW_W) % VIEW_W,
        54 + ((i * 29 + t * 0.6) % 126),
        2,
        2,
        [PAL.r, PAL.y, PAL.g, PAL.c, PAL.pu, PAL.o][i % 6],
      );
  }
}
