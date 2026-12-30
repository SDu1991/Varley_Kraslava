import { bareTrees } from '@/game/backgrounds/seasonMode';
import { bareBg } from '@/game/backgrounds/trees';
import { seededRandom } from '@/game/core/math';
import { makeSprite } from '@/game/core/pixels';

export const WALL = makeSprite(256, 44, (p) => {
  const R = seededRandom(71),
    Wd = 256,
    top = 5,
    Hh = 44,
    cols = ['#a6a092', '#98928a', '#b6ae9e', '#8c8a84', '#a6987f', '#b2a48e', '#9a8e7c', '#8a8478', '#c0b8a8'];
  p(0, top, Wd, Hh - top, '#66625a');
  const occ = new Uint8Array(Wd * Hh);
  const fits = (x: number, y: number, w: number, hh: number) => {
    if (y < top + 1 || y + hh > Hh) return false;
    for (let yy = y - 1; yy < y + hh + 1; yy++)
      for (let xx = x - 1; xx < x + w + 1; xx++) {
        const X = ((xx % Wd) + Wd) % Wd;
        if (yy >= 0 && yy < Hh && occ[yy * Wd + X]) return false;
      }
    return true;
  };
  const stone = (x: number, y: number, w: number, hh: number) => {
    for (let yy = y; yy < y + hh; yy++) for (let xx = x; xx < x + w; xx++) occ[yy * Wd + (((xx % Wd) + Wd) % Wd)] = 1;
    const c = cols[Math.floor(R() * cols.length)];
    for (const o of [0, Wd]) {
      const X = x - o;
      const r = Math.min(3, Math.floor(Math.min(w, hh) / 3));
      for (let yy = 0; yy < hh; yy++) {
        const d = yy < r ? r - yy : yy >= hh - r ? yy - (hh - r - 1) : 0;
        p(X + d, y + yy, w - d * 2, 1, c);
      }
      p(X + r, y, w - r * 2, 1, '#d4ccbc');
      p(X + 1, y + r, 1, Math.max(1, hh - r * 2), '#c8c0b0');
      p(X + r, y + hh - 1, w - r * 2, 1, '#6e6a60');
      p(X + w - 1, y + r, 1, Math.max(1, hh - r * 2), '#7a766c');
      if (w > 8 && R() < 0.5)
        p(X + 2 + Math.floor(R() * (w - 5)), y + 2 + Math.floor(R() * Math.max(1, hh - 4)), 2, 1, '#7e786e');
      if (w > 10 && R() < 0.3) p(X + 3, y + hh - 3, 3, 1, '#6a8a4a');
    }
  };
  for (let i = 0; i < 5000; i++) {
    const big = i < 260,
      w = big ? 8 + Math.floor(R() * 12) : 3 + Math.floor(R() * 6),
      hh = big ? 6 + Math.floor(R() * 7) : 3 + Math.floor(R() * 4),
      x = Math.floor(R() * Wd),
      y = top + 1 + Math.floor(R() * (Hh - top - hh));
    if (fits(x, y, w, hh)) stone(x, y, w, hh);
  }
  for (let y = top; y < Hh; y++)
    for (let x = 0; x < Wd; x++) if (!occ[y * Wd + x] && R() < 0.15) p(x, y, 1, 1, '#5a564e');
  p(0, 0, Wd, 5, '#76726a');
  p(0, 0, Wd, 1, '#aaa69c');
  p(0, 1, Wd, 1, '#949086');
  p(0, 4, Wd, 1, '#4a4640');
  p(0, 5, Wd, 1, '#3a3632');
  for (let x = 0; x < Wd; x += 3) if (R() < 0.3) p(x, 0, 2 + Math.floor(R() * 3), 1, '#5a7a44');
  p(0, 0, Wd, Hh, '#7a8aa018');
});
export const mkRoofs = () =>
  makeSprite(640, 64, (p) => {
    const R = seededRandom(17);
    const kinds = [
      { t: 's', c: ['#8e9092', '#6e7072', '#a8aaac'] },
      { t: 's', c: ['#7e8284', '#62666a', '#9a9ea0'] },
      { t: 's', c: ['#94928a', '#74726c', '#acaaa2'] },
      { t: 'j', c: ['#4a7a5a', '#3a5e46', '#6a9a7a'] },
      { t: 'j', c: ['#8a3a2e', '#6a2a22', '#aa5a4a'] },
      { t: 'j', c: ['#9aa0a8', '#7a8088', '#c4cad0'] },
      { t: 'j', c: ['#3e5a7a', '#2e4460', '#5a7a9a'] },
    ];
    for (let i = 0; i < 30; i++) {
      const cx = Math.floor(R() * 640),
        r = 10 + Math.floor(R() * 12),
        c = R() < 0.5 ? '#3a5a44' : '#4a6a4e';
      if (bareTrees) for (const o of [0, 640, -640]) bareBg(p, cx + o, 52, Math.min(50, r * 2.7));
      else
        for (const o of [0, 640, -640])
          for (let yy = -r; yy < r; yy++) {
            const w = Math.round(Math.sqrt(r * r - yy * yy) * 1.2);
            p(cx + o - w, 42 - r * 0.4 + yy, w * 2, 1, c);
          }
    }
    let x = 4;
    while (x < 640) {
      const w = 48 + Math.floor(R() * 44),
        hh = 14 + Math.floor(R() * 12),
        k = kinds[Math.floor(R() * kinds.length)],
        c = k.c,
        base = 52,
        hip = R() < 0.45;
      if (x + w > 636) break;
      for (let yy = 0; yy < hh; yy++) {
        const t = yy / hh,
          inset = hip ? Math.round((1 - t) * hh * 0.9) : Math.round((1 - t) * hh * 0.35);
        const x0 = x + inset,
          ww = w - inset * 2;
        p(x0, base - hh + yy, ww, 1, c[0]);
        for (let xx = x0; xx < x0 + ww; xx++) {
          const m = k.t === 's' ? (xx - x) % 3 : (xx - x) % 7;
          if (k.t === 's') {
            if (m === 0) p(xx, base - hh + yy, 1, 1, c[1]);
            else if (m === 1) p(xx, base - hh + yy, 1, 1, c[2]);
          } else {
            if (m === 0) p(xx, base - hh + yy, 1, 1, c[2]);
            else if (m === 1) p(xx, base - hh + yy, 1, 1, c[1]);
          }
        }
        if (k.t === 's' && yy % 7 === 6) p(x0, base - hh + yy, ww, 1, c[1]);
      }
      if (k.t === 's')
        for (let i = 0; i < 5; i++) {
          const px = x + 6 + Math.floor(R() * (w - 14)),
            py = base - hh + 4 + Math.floor(R() * (hh - 6));
          p(px, py, 3 + Math.floor(R() * 4), 2, R() < 0.5 ? '#5a6a4a' : '#6a6a62');
        }
      else
        for (let i = 0; i < 3; i++) {
          const px = x + 8 + Math.floor(R() * (w - 16));
          p(px, base - hh + 3, 2, hh - 5, '#ffffff30');
        }
      const ins = hip ? Math.round(hh * 0.9) : Math.round(hh * 0.35);
      p(x + ins, base - hh - 1, w - ins * 2, 2, c[1]);
      p(x + ins, base - hh - 1, w - ins * 2, 1, c[2]);
      p(x - 2, base, w + 4, 2, c[1]);
      p(x, base + 2, w, 12, R() < 0.5 ? '#c8bca4' : '#b8ae98');
      if (R() < 0.8) {
        const chx = x + Math.floor(w * (0.25 + R() * 0.4));
        p(chx, base - hh - 4 + Math.floor(hh * 0.3), 5, Math.floor(hh * 0.5) + 2, R() < 0.5 ? '#8a4a3a' : '#8a8680');
        p(chx - 1, base - hh - 5 + Math.floor(hh * 0.3), 7, 2, '#4a4440');
      }
      x += w + 6 + Math.floor(R() * 24);
    }
  });
export const ROOFS = mkRoofs();
export const GRASS = makeSprite(128, 26, (p) => {
  const R = seededRandom(5);
  for (let x = 0; x < 128; x++) {
    const hh = 6 + Math.floor(R() * 12) + (Math.sin(x / 9) > 0.4 ? 6 : 0),
      c = ['#3a6a2e', '#4a7a34', '#2e5a28', '#5a8a3a'][Math.floor(R() * 4)];
    const lean = Math.floor(R() * 3) - 1;
    for (let y = 0; y < hh; y++) p(x + (y > hh * 0.6 ? lean : 0), 26 - 1 - y, 1, 1, c);
    if (R() < 0.06) {
      p(x - 1, 26 - hh - 2, 3, 2, R() < 0.5 ? '#e8e0f0' : '#e8c84a');
    }
  }
  p(0, 22, 128, 4, '#2a4a22');
});
