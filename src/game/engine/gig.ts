import { noteFrequency } from '@/game/core/songs';
import { SFX, audioCtx, audioInit, musicGain, noise, playMusic, tone } from '@/game/core/audio';
import { clamp, random } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { save, store } from '@/game/core/save';
import { startEnding } from '@/game/engine/ending';
import { GIG_LEAD, GIG_NOTES, GIG_ROOTS, GIG_STEP, GIG_TOTAL } from '@/game/engine/gigSong';
import { buzz, clearPressed, pressed } from '@/game/engine/input';
import { gameOnTable } from '@/game/engine/progress';
import { game } from '@/game/engine/state';
import type { Flag } from '@/game/types';

export const GIG_X = [130, 160, 190];
export const GIG_COLORS = ['#e84a4a', '#f2c14e', '#4a9af0'];
export const GIG_HIT_Y = 148;
const gigCrowd = (reh: Flag) => (reh ? 6 : 6 + Math.round((gameOnTable() * 18) / 21));
export function openGig(reh: Flag) {
  if (reh && game.mode !== 'title' && game.mode !== 'gig') return;
  audioInit();
  game.mode = 'gig';
  game.tick = 0;
  game.paused = false;
  playMusic(null);
  clearPressed();
  game.gig = {
    reh,
    st: 'intro',
    sel: 0,
    t: 0,
    n: 0,
    hits: 0,
    str: 0,
    best: 0,
    ex: 45,
    fb: { text: '', t: 0, col: '' },
    fl: [0, 0, 0],
    pop: [],
    N: GIG_NOTES.map((n) => ({ n: n.n, l: n.l, h: n.h, i: n.i, s: 0 })),
    crowd: gigCrowd(reh),
    a0: null,
  };
}
export function gigGo() {
  const g = game.gig;
  g.st = 'play';
  g.t = -GIG_STEP * 8;
  g.n = -8;
  game.tick = 0;
  pressed.ok = 0;
}
export function gigLeave() {
  const g = game.gig;
  clearPressed();
  if (g.reh) {
    game.mode = 'title';
    game.tick = 0;
    playMusic('title');
  } else startEnding();
}
export function gigHit(l: number) {
  const g = game.gig;
  g.fl[l] = 8;
  let b = null,
    d = 9;
  for (const n of g.N) {
    if (n.s || !n.h || n.l !== l) continue;
    const e = Math.abs(n.i * GIG_STEP - g.t);
    if (e < d) {
      d = e;
      b = n;
    }
  }
  if (!b) {
    if (audioCtx) tone(90, 0.05, 'square', 0.06, 0.8);
    return;
  }
  b.s = 1;
  g.hits++;
  g.str++;
  g.best = Math.max(g.best, g.str);
  g.ex = Math.min(100, g.ex + (d < 4.5 ? 3.2 : 2));
  const f = noteFrequency(b.n);
  tone(f, 0.34, 'sawtooth', 0.2, 1.003);
  tone(f * 1.5, 0.26, 'square', 0.05);
  tone(f / 2, 0.3, 'sawtooth', 0.1);
  g.fb = { text: d < 4.5 ? 'Отлично!' : 'Есть!', t: 26, col: d < 4.5 ? PAL.y : PAL.g };
  for (let i = 0; i < 7; i++)
    g.pop.push({ x: GIG_X[l], y: GIG_HIT_Y, vx: random(-1.4, 1.4), vy: random(-2.4, -0.6), t: 18, c: GIG_COLORS[l] });
  buzz(8);
}
export function stepGig() {
  const g = game.gig;
  if (g.st === 'intro') {
    if (game.tick < 15) return;
    if (pressed.l || pressed.r || pressed.d) {
      g.sel ^= 1;
      SFX.bump();
    } else if ((pressed.ok && !pressed.u) || pressed.a) {
      g.sel ? gigLeave() : gigGo();
    }
    return;
  }
  if (g.st === 'end') {
    if (game.tick > 40 && (pressed.ok || pressed.a)) gigLeave();
    return;
  }
  g.t++;
  if (audioCtx && audioCtx.state === 'running') {
    if (g.a0 === null) g.a0 = audioCtx.currentTime - g.t / 60;
    const d = (audioCtx.currentTime - g.a0) * 60 - g.t;
    if (Math.abs(d) > 18) g.a0 = audioCtx.currentTime - g.t / 60;
    else g.t += clamp(d * 0.08, -0.25, 0.25);
  }
  if (pressed.l) gigHit(0);
  if (pressed.u || pressed.j || pressed.d || pressed.a || pressed.ok) gigHit(1);
  if (pressed.r) gigHit(2);
  const END = GIG_LEAD.length;
  while (g.n * GIG_STEP < g.t + 7) {
    const i = g.n++,
      t0 = Math.max(0, (i * GIG_STEP - g.t) / 60),
      B = GIG_STEP / 60;
    if (i < 0) {
      if (i % 2 === 0) {
        tone(i === -8 ? 1400 : 1100, 0.04, 'square', 0.35, 0, t0, musicGain);
        noise(0.03, 0.3, 5000, t0, musicGain);
      }
      continue;
    }
    if (i >= END) {
      if (i === END) {
        for (const f of [110, 165, 220]) tone(f, 1.4, 'sawtooth', 0.18, 1, t0, musicGain);
        noise(0.9, 0.3, 6000, t0, musicGain);
      }
      continue;
    }
    const sec = i >> 6,
      r = noteFrequency(GIG_ROOTS[i >> 3]),
      k = i & 7;
    if (sec || k % 2 === 0) tone(k === 2 || k === 6 || k === 7 ? r * 2 : r, B * 0.9, 'triangle', 0.5, 0, t0, musicGain);
    if (k === 0 || (k === 4 && sec)) for (const m of [2, 3]) tone(r * m, B * 3.6, 'sawtooth', 0.07, 1, t0, musicGain);
    const d = (sec === 1 || sec === 3 ? 'KHSHKKSH' : sec === 2 ? 'KKSHKKSS' : 'KHSHKHSH')[k];
    if (d === 'K') tone(120, 0.1, 'sine', 0.7, 0.3, t0, musicGain);
    else if (d === 'S') noise(0.1, 0.4, 1800, t0, musicGain);
    else noise(0.03, 0.15, 8000, t0, musicGain);
    const p = g.N.find((q) => q.i === i);
    if (p && !p.h && g.str > 0) {
      tone(noteFrequency(p.n), B * 0.9, 'sawtooth', 0.1, 0, t0);
    }
  }
  for (const n of g.N)
    if (!n.s && n.h && g.t - n.i * GIG_STEP > 9) {
      n.s = 2;
      g.str = 0;
      g.ex = Math.max(8, g.ex - 3.5);
      g.fb = { text: 'Мимо', t: 22, col: '#a99fc0' };
    }
  for (let i = 0; i < 3; i++) if (g.fl[i] > 0) g.fl[i]--;
  for (const q of g.pop) {
    q.t--;
    q.x += q.vx;
    q.y += q.vy;
    q.vy += 0.14;
  }
  g.pop = g.pop.filter((q) => q.t > 0);
  if (g.fb.t > 0) g.fb.t--;
  if (g.t > END * GIG_STEP + 80) {
    g.st = 'end';
    game.tick = 0;
    const a = g.hits / GIG_TOTAL;
    g.stars = a >= 0.9 ? 3 : a >= 0.7 ? 2 : a >= 0.4 ? 1 : 0;
    store.gig = Math.max(store.gig || 0, g.stars);
    save();
    if (g.stars) SFX.grow();
    else SFX.shrink();
  }
}
