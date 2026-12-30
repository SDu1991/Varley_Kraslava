import { GROUND_ROW, TILE, VIEW_W, ctx } from '@/game/core/canvas';
import { seededRandom } from '@/game/core/math';
import { makeSprite } from '@/game/core/pixels';
import { season } from '@/game/engine/season';
import { camera, game, level } from '@/game/engine/state';
import type { Flag, Level, Sprite } from '@/game/types';

/* ---------- ямы в разрезе: песок, земля с корнями и камнями, труба, внизу вода ---------- */
const pitCache: Record<string, Sprite> = {};
function pitSprite(w: number, vis: number, f: number, wi: boolean) {
  const key = w + ',' + vis + ',' + f + ',' + wi;
  if (pitCache[key]) return pitCache[key];
  const k = vis / 38,
    Y = (v: number) => Math.round(v * k),
    E = 4,
    H0 = vis + 70;
  return (pitCache[key] = makeSprite(w + E * 2, H0, (p) => {
    const R = seededRandom(w * 7 + vis),
      jl: number[] = [],
      jr: number[] = [];
    for (let y = 0; y < H0; y++) {
      const t = [0, 1, 2, 2, 1, 0, 1, 1][(y + 1) % 8],
        u = [1, 2, 2, 1, 0, 1, 0, 0][(y + 3) % 8];
      jl.push(E - t);
      jr.push(E + w + u);
    }
    const row = (y: number, c: string) => p(jl[y], y, jr[y] - jl[y], 1, c),
      x0 = E,
      x1 = E + w,
      sand = Y(10),
      pipe = Y(17),
      pb = pipe + 7,
      wat = Math.max(pb + 4, Y(27));
    for (let y = 0; y < H0; y++)
      row(y, y < sand ? '#bda26a' : y < pipe ? '#76543a' : y < wat ? '#64432e' : wi ? '#7fa6c4' : '#39615e');
    for (let x = x0 - 2; x < x1 + 2; x++) {
      const s = Math.round(Math.sin(x * 0.23 + 1) * 1.4);
      p(x, sand + s - 1, 1, 2, '#a3824f');
      p(x, sand + s + 1, 1, 2, '#76543a');
      if ((x * 7) % 5 === 0) p(x, sand - 3 + (x % 3), 1, 1, '#d4bc86');
      for (let i = 0; i < Math.max(2, (pipe - sand) / 4); i++)
        if (R() < 0.3) p(x, sand + 3 + Math.floor(R() * (pipe - sand - 3)), 2, 1, R() < 0.5 ? '#5f4029' : '#8a6546');
    }
    for (let i = 0; i < w / 5; i++)
      p(
        x0 + Math.floor(R() * w),
        pb + 1 + Math.floor(R() * Math.max(1, wat - pb - 2)),
        3,
        1,
        i % 2 ? '#523523' : '#76523a',
      );
    // корни
    for (const q of [0.24, 0.8]) {
      let x = Math.round(x0 + w * q);
      for (let y = 4; y < 4 + Y(10); y++) {
        p(x, y, 1, 1, '#3e2418');
        if (y % 3 === 0) x += y < Y(8) ? 1 : -1;
      }
    }
    // камни
    const st = (x: number, y: number, b: Flag) => {
      if (b) {
        p(x, y, 4, 4, '#2a1c16');
        p(x + 1, y - 1, 2, 6, '#2a1c16');
        p(x - 1, y + 1, 6, 2, '#2a1c16');
        p(x, y, 4, 4, '#b8a898');
        p(x + 1, y, 2, 1, '#e0d4c6');
        p(x + 1, y + 3, 3, 1, '#8c7c70');
      } else {
        p(x - 1, y, 4, 2, '#2a1c16');
        p(x, y - 1, 2, 4, '#2a1c16');
        p(x, y, 2, 2, '#cabcac');
      }
    };
    const g = pipe - sand;
    st(Math.round(x0 + w * 0.36), pipe - 4, 0);
    st(Math.round(x0 + w * 0.64), pipe - 6, 1);
    st(Math.round(x0 + w * 0.9), pipe - 5, 0);
    if (g > 10) st(Math.round(x0 + w * 0.12), sand + 4, 1);
    const h = wat - pb;
    st(Math.round(x0 + w * 0.14), pb + (h > 7 ? h - 6 : 1), h > 7);
    st(Math.round(x0 + w * 0.6), pb + 1, 0);
    st(Math.round(x0 + w * 0.88), pb + (h > 7 ? 2 : 1), h > 7);
    if (h > 12) st(Math.round(x0 + w * 0.4), pb + 4, 1);
    // труба с муфтой
    for (let i = 0; i < 7; i++)
      row(pipe + i, ['#120e16', '#b4c6d6', '#8ea6ba', '#6c879e', '#546c84', '#3c5066', '#120e16'][i]);
    {
      const x = Math.round(x0 + w / 2) - 4;
      p(x, pipe - 1, 8, 9, '#120e16');
      p(x + 1, pipe, 6, 7, '#b86a34');
      p(x + 1, pipe, 6, 2, '#de9a5c');
      p(x + 1, pipe + 6, 6, 1, '#8a4a22');
    }
    // вода
    row(wat, wi ? '#f4fafe' : '#cfe0c8');
    row(wat + 1, wi ? '#c8deee' : '#5f8c84');
    for (let y = wat + 3; y < H0; y += 2)
      for (let i = 0; i < w / 14; i++) {
        const x = x0 + ((i * 17 + y * 11 + f * 3) % (w - 8));
        p(x, y, 3 + ((x + y) % 4), 1, wi ? '#b8d4e8' : (i + y) % 3 ? '#5d8a84' : '#a4c4bc');
      }
    for (let y = 0; y < 9; y++) row(y, 'rgba(28,14,14,' + (0.6 - y * 0.06).toFixed(2) + ')');
    // устье ямы и рваные края
    for (let x = x0 - 1; x < x1 + 1; x++) {
      const n = 2 + [0, 1, 1, 2, 1, 0][(x >> 1) % 6];
      p(x, 0, 1, n, '#2a1812');
    }
    if (wi) for (let x = x0; x < x1; x++) p(x, sand - 3 + ((x >> 2) % 2), 1, 2, '#dfe9f6');
    for (let y = 0; y < H0; y++) {
      p(jl[y], y, 1, 1, '#2a1812');
      p(jl[y] + 1, y, 1, 1, '#00000050');
      p(jr[y] - 1, y, 1, 1, '#2a1812');
      p(jr[y] - 2, y, 1, 1, '#00000050');
      p(jl[y] - 1, y, 1, 1, '#cdb9a4');
      p(jr[y], y, 1, 1, '#cdb9a4');
    }
  }));
}
export function drawPit(x: number, y: number, w: number, t: number) {
  ctx.drawImage(
    pitSprite(w, Math.max(38, 180 - t * TILE), season === 3 ? 0 : Math.floor(game.tick / 24) % 3, season === 3),
    x - 4,
    y,
  );
}
/* ямы уровня: пустые столбцы до самого низа */
function levelPits(L: Level) {
  if (L.pitl) return L.pitl;
  const r: [number, number][] = [];
  let s = -1;
  for (let x = 0; x <= L.w; x++) {
    let e = x < L.w;
    for (let y = GROUND_ROW; y < 12 && e; y++) if (L.g[y][x] !== '.') e = false;
    if (e && s < 0) s = x;
    if (!e && s >= 0) {
      r.push([s, x - s]);
      s = -1;
    }
  }
  return (L.pitl = r);
}
export function drawPits() {
  if (level.th !== 'street' && level.th !== 'yard' && level.th !== 'park') return;
  for (const [a, n] of levelPits(level)) {
    const x = a * TILE - Math.round(camera.x);
    if (x < VIEW_W + 4 && x + n * TILE > -4) drawPit(x, GROUND_ROW * TILE - Math.round(camera.y), n * TILE, GROUND_ROW);
  }
}
