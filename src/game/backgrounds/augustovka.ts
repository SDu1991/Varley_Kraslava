import { bareTrees, pineColors } from '@/game/backgrounds/seasonMode';
import { bareBg } from '@/game/backgrounds/trees';
import { seededRandom } from '@/game/core/math';
import { makeSprite } from '@/game/core/pixels';
import type { Flag } from '@/game/types';

/** Дерево на горе: x, низ, размер, порода. */
type Plant = [x: number, base: number, size: number, kind: string];

/* ---------- Августовка: фон ---------- */
export function farAugu() {
  return makeSprite(640, 130, (p) => {
    const R = seededRandom(55);
    for (let x = 0; x < 640; x++) {
      const h = 58 + Math.sin(x / 60) * 14 + Math.sin(x / 19) * 5;
      p(x, 130 - h, 1, h, '#3a4664');
    }
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(R() * 640),
        hh = 8 + Math.floor(R() * 7),
        base = 130 - (58 + Math.sin(x / 60) * 14 + Math.sin(x / 19) * 5) + hh * 0.6;
      for (let r = 0; r < hh; r++) {
        const w = Math.max(1, Math.round((r / hh) * 4));
        p(x - w, base - hh + r, w * 2 + 1, 1, '#2c3650');
      }
    }
    for (let x = 0; x < 640; x++) {
      const h = 36 + Math.sin(x / 45 + 1) * 10 + Math.sin(x / 13) * 3;
      p(x, 130 - h, 1, h, '#2c4a3c');
    }
    for (let i = 0; i < 120; i++) {
      const x = Math.floor(R() * 640),
        hh = 12 + Math.floor(R() * 10),
        base = 130 - (36 + Math.sin(x / 45 + 1) * 10 + Math.sin(x / 13) * 3) + 4;
      p(x, base - hh + 4, 1, hh, '#3a2a20');
      for (let r = 0; r < hh - 3; r++) {
        const w = Math.max(1, Math.round(((r % 5) + r / 2) / 2.6));
        p(x - w, base - hh + r, w * 2 + 1, 1, r % 5 === 0 ? pineColors[0] : pineColors[1]);
      }
    }
  });
}
export function midAugu() {
  return makeSprite(960, 112, (p) => {
    const R = seededRandom(77),
      B = 112;
    const win = (x: number, y: number, lit: Flag) => {
      p(x - 1, y - 1, 6, 7, '#f4f0e8');
      p(x, y, 4, 5, lit ? '#ffd27a' : '#3a4466');
      p(x + 2, y, 1, 5, '#f4f0e8');
    };
    const gable = (x: number, w: number, top: number, rh: number, col: string) => {
      for (let r = 0; r < rh; r++) {
        const half = Math.round((r / rh) * (w / 2 + 2));
        p(
          x + w / 2 - half,
          top + r,
          half * 2,
          1,
          bareTrees && r < rh * 0.6 ? (r < 1 ? '#ffffff' : '#e6eef8') : r < 1 ? '#3a3a44' : col,
        );
      }
    };
    const house = (x: number, base: number, w: number, c: string, rc: string) => {
      const hh = Math.round(w * 0.55);
      gable(x, w, base - hh - Math.round(w * 0.32), Math.round(w * 0.32), rc);
      p(x, base - hh, w, hh, c);
      for (let r = 0; r < hh; r += 3) p(x, base - hh + r, w, 1, '#00000022');
      win(x + 3, base - hh + 4, R() < 0.6);
      if (w > 20) win(x + w - 8, base - hh + 4, R() < 0.6);
      p(x + w - 6, base - hh - Math.round(w * 0.32) - 3, 2, 5, '#7a4a3a');
    };
    const pine = (x: number, base: number, hh: number) => {
      p(x, base - hh + 4, 1, hh - 2, '#3a2a20');
      for (let r = 0; r < hh - 3; r++) {
        const w = Math.max(1, Math.round(((r % 5) + r / 2) / 2.6));
        p(x - w, base - hh + r, w * 2 + 1, 1, r % 5 === 0 ? pineColors[0] : pineColors[1]);
      }
    };
    const bush = (x: number, base: number, r: number) => {
      if (bareTrees) {
        bareBg(p, x, base, r * 2);
        return;
      }
      p(x - r, base - r * 2, r * 2, r * 2, '#3a6a34');
      p(x - r + 2, base - r * 2 + 1, r, 2, '#5a8a4a');
    };
    const HP = [
      [0, 14],
      [50, 62],
      [115, 100],
      [175, 84],
      [228, 36],
      [262, 24],
      [300, 34],
      [350, 78],
      [405, 98],
      [455, 88],
      [495, 64],
      [520, 56],
      [546, 64],
      [578, 78],
      [708, 78],
      [782, 64],
      [860, 60],
      [960, 58],
    ];
    const hillY = (x: number) => {
      for (let i = 0; i < HP.length - 1; i++) {
        const [x0, y0] = HP[i],
          [x1, y1] = HP[i + 1];
        if (x >= x0 && x <= x1) {
          const t = (1 - Math.cos(((x - x0) / (x1 - x0)) * Math.PI)) / 2;
          return Math.round(y0 + (y1 - y0) * t + (x < 500 ? Math.sin(x / 7) * 1.2 : 0));
        }
      }
      return 0;
    };
    const disc = (x: number, y: number, r: number, rx: number, c: string) => {
      for (let yy = -r; yy < r; yy++) {
        const w = Math.round(Math.sqrt(r * r - yy * yy) * rx);
        p(x - w, y + yy, w * 2, 1, c);
      }
    };
    const T5: Record<string, (x: number, b: number, s: number) => void> = {
      pine: (x: number, b: number, s: number) => {
        const hh = Math.round(30 * s);
        p(x, b - hh + 6, 2, hh - 4, '#3a2a20');
        for (let r = 0; r < hh - 6; r++) {
          const w = Math.max(1, Math.round(((r % 7) + r / 2.2) / 2.4));
          p(x - w + 1, b - hh + r, w * 2, 1, r % 7 === 0 ? pineColors[0] : r % 7 < 3 ? pineColors[2] : pineColors[1]);
        }
      },
      birch: (x: number, b: number, s: number) => {
        const hh = Math.round(26 * s);
        p(x, b - hh, 2, hh, '#e8e8e0');
        for (let y = b - hh + 2; y < b; y += 3) p(x + (y % 2), y, 1, 1, '#2a2a2a');
        const n = Math.round(18 * s);
        for (let r = 0; r < n; r++) {
          const w = Math.round(Math.sin(((r + 1) / n) * Math.PI) * 6 * s);
          p(x + 1 - w, b - hh - 5 + r, w * 2, 1, r % 3 ? '#6aa040' : '#8ac050');
        }
      },
      willow: (x: number, b: number, s: number) => {
        const hh = Math.round(12 * s);
        p(x, b - hh, 3, hh, '#5a4a30');
        const cw = Math.round(11 * s);
        disc(x + 1, b - hh - Math.round(4 * s), Math.round(6 * s), 1.8, '#4a7a34');
        for (let i = -cw; i < cw; i += 2) {
          const l = Math.round((6 + ((i * 7) & 7)) * s);
          p(x + 1 + i, b - hh - Math.round(3 * s), 1, l, i % 4 ? '#6a9a44' : '#4a7a34');
        }
      },
      alder: (x: number, b: number, s: number) => {
        const hh = Math.round(12 * s);
        p(x, b - hh, 2, hh, '#3a3028');
        disc(x + 1, b - hh - Math.round(9 * s), Math.round(11 * s), 0.65, '#24502a');
        disc(x, b - hh - Math.round(12 * s), Math.round(6 * s), 0.6, '#2e5e30');
        p(x - 2, b - hh - Math.round(16 * s), 3, 2, '#3e6e3a');
      },
      linden: (x: number, b: number, s: number) => {
        const hh = Math.round(10 * s);
        p(x, b - hh, 3, hh, '#4a3420');
        const r = Math.round(10 * s);
        disc(x + 1, b - hh - r + 2, r, 1.15, '#3a7034');
        disc(x - Math.round(4 * s), b - hh - r - 2, Math.round(r * 0.6), 1, '#4a8a3c');
        disc(x + Math.round(5 * s), b - hh - r, Math.round(r * 0.55), 1, '#4a8a3c');
        p(x - 3, b - hh - r * 2 + 3, 6, 2, '#6aa44a');
      },
    };
    if (bareTrees) {
      T5.birch = (x, b, s) => bareBg(p, x, b, 31 * s, { trunk: '#e8e8e0' });
      T5.willow = (x, b, s) => bareBg(p, x, b, 22 * s);
      T5.alder = (x, b, s) => bareBg(p, x, b, 30 * s);
      T5.linden = (x, b, s) => bareBg(p, x, b, 27 * s, { c: '#4c3a34' });
    }
    const KIND = () => {
      const k = R();
      return k < 0.34 ? 'pine' : k < 0.52 ? 'birch' : k < 0.64 ? 'willow' : k < 0.82 ? 'alder' : 'linden';
    };
    /* гора справа за возвышенностью */
    {
      const DM = (x: number) => {
        const t = (x - 630) / 270;
        return t < 0 ? 0 : Math.round(Math.sin(Math.min(1, t) * Math.PI * 0.7) * 100 + Math.sin(x / 7) * 1.2);
      };
      for (let x = 630; x < 960; x++) {
        const y = DM(x);
        if (y > 0) p(x, B - y, 1, y, '#3a6a3a');
      }
      const Ls: Plant[] = [];
      for (let i = 0; i < 560; i++) {
        const x = 632 + Math.floor(R() * 328),
          y = DM(x);
        if (y < 10) continue;
        Ls.push([x, B - y + 4 + Math.floor(R() * Math.max(1, y - 20)), 0.55 + R() * 0.45, KIND()]);
      }
      Ls.sort((a, b) => a[1] - b[1]);
      for (const [x, b, s, k] of Ls) T5[k](x, b, s);
    }
    /* смешанный густой лес за горами */
    {
      const L: Plant[] = [];
      for (let i = 0; i < 900; i++) {
        const x = Math.floor(R() * 960);
        if (x > 785) continue;
        if (x > 244 && x < 284 && R() < 0.85) continue;
        L.push([
          x,
          B - Math.max(0, hillY(x)) + 4 + Math.floor(R() * 5),
          0.7 + R() * 0.55 + (x > 380 && x < 820 ? 0.15 : 0),
          KIND(),
        ]);
      }
      L.sort((a, b) => a[1] - b[1]);
      for (const [x, b, s, k] of L) T5[k](x, b, s);
    }
    /* земля холмов */
    for (let x = 0; x < 960; x++) {
      const y = hillY(x);
      if (y > 0) p(x, B - y, 1, y, x > 535 && x < 800 ? '#4a8240' : x > 590 ? '#3e6e3a' : '#3a6a3a');
    }
    /* луг и кусты в начале */
    for (let i = 0; i < 18; i++) {
      const x = 20 + i * 26 + Math.floor(R() * 10);
      if (x > 440) break;
      if (x > 236 && x < 292) continue;
      bush(x, B, 4 + Math.floor(R() * 4));
    }
    for (let i = 0; i < 10; i++) {
      let x = 10 + Math.floor(R() * 420);
      if (x > 200 && x < 320) x -= 150;
      pine(x, B, 16 + Math.floor(R() * 10));
    }
    /* просёлочная дорога между первыми горами и дома по сторонам */
    {
      const top = B - hillY(262) - 1,
        cxr = (y: number) => {
          const t = (y - top) / (B - top);
          return 262 + Math.round(Math.sin(t * 9.5) * (2 + t * 7));
        };
      for (let y = top; y < B; y++) {
        const t = (y - top) / (B - top),
          hw = Math.round(2 + t * 16),
          c = cxr(y);
        p(c - hw - 1, y, hw * 2 + 2, 1, '#7a6a44');
        p(c - hw, y, hw * 2, 1, '#b0905e');
        if (hw > 4) {
          p(c - Math.round(hw * 0.45), y, 1, 1, '#8a6e44');
          p(c + Math.round(hw * 0.45), y, 1, 1, '#8a6e44');
        }
        if (hw > 6 && y % 3 === 0) p(c - 1, y, 2, 1, '#5a8a3a');
      }
      for (let i = 0; i < 12; i++) {
        const y = top + Math.floor(R() * (B - top)),
          c = cxr(y);
        p(c - 2 + Math.floor(R() * 5), y, 2, 1, '#d0b07e');
      }
      const vh = (x: number, base: number, w: number, c: string, rc: string) => {
        const hh = Math.round(w * 0.6),
          rh = Math.round(w * 0.38);
        gable(x - 1, w + 2, base - hh - rh, rh, rc);
        p(x, base - hh, w, hh, c);
        for (let r = 0; r < hh; r += 3) p(x, base - hh + r, w, 1, '#00000022');
        win(x + 2, base - hh + 3, R() < 0.6);
        if (w > 14) win(x + w - 7, base - hh + 3, R() < 0.6);
        p(x + w - 5, base - hh - rh - 2, 2, 4, '#7a4a3a');
      };
      const fence = (x0: number, x1: number, base: number) => {
        for (let x = x0; x <= x1; x += 3) p(x, base - 4, 1, 4, '#8a6a40');
        p(x0, base - 3, x1 - x0 + 1, 1, '#a07a4a');
      };
      const hc = ['#e8dcc0', '#c8a070', '#a8b8c8', '#d8c890', '#b8a890', '#e0c0a8'],
        hr = ['#6a6a74', '#7a3a2a', '#5a5a66', '#8a8a8a'];
      [
        [214, 18, 0],
        [236, 14, 1],
        [248, 10, 2],
        [286, 16, 3],
        [300, 12, 4],
        [274, 9, 5],
      ].forEach(([x, w, i]) => {
        const base = B - hillY(x + w / 2) + 2;
        vh(x, base, w, hc[i], hr[i % 4]);
        if (w > 11) fence(x - 4, x + w + 3, base + 1);
      });
      for (const [x, s] of [
        [208, 16],
        [232, 12],
        [312, 15],
        [296, 10],
      ])
        pine(x, B - hillY(x) + 4, s + 6);
    }
    /* памятник Карницкому и тропинка */
    const PP: [number, number][] = [],
      nearPath = (x: number, b: number, hw: number, up: number) =>
        PP.some(([px, py]) => Math.abs(px - x) < hw && py <= b + 2 && py >= b - up);
    const mx = 520,
      line = (x0: number, y0: number, x1: number, y1: number) => {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(x0 + ((x1 - x0) * i) / n),
            y = Math.round(y0 + ((y1 - y0) * i) / n);
          PP.push([x, y]);
          p(x - 3, y, 7, 3, '#8a7048');
          p(x - 2, y, 5, 2, '#d8b888');
          p(x - 1, y, 3, 1, '#f0dcaa');
        }
      };
    {
      const L: Plant[] = [];
      for (let i = 0; i < 520; i++) {
        const x = 4 + Math.floor(R() * 494);
        if (x > 232 && x < 294) continue;
        const hy = hillY(x);
        if (hy < 12) continue;
        L.push([x, B - hy + 5 + Math.floor(R() * Math.max(1, hy - 10)), 0.55 + R() * 0.45, KIND()]);
      }
      L.sort((a, b) => a[1] - b[1]);
      for (const [x, b, s, k] of L) T5[k](x, b, s);
    }
    {
      const birch = (x: number, base: number, s: number) => {
        if (bareTrees) {
          bareBg(p, x, base, 25 * s, { trunk: '#e8e8e0' });
          return;
        }
        const hh = Math.round(20 * s);
        p(x, base - hh, 2, hh, '#e8e8e0');
        for (let y = base - hh + 2; y < base; y += 3) p(x + (y % 2), y, 1, 1, '#2a2a2a');
        const cw = Math.round(6 * s);
        for (let r = 0; r < Math.round(14 * s); r++) {
          const w = Math.round(Math.sin(((r + 1) / (14 * s)) * Math.PI) * cw);
          p(x + 1 - w, base - hh - 4 + r, w * 2, 1, r % 3 ? '#7ab04a' : '#9ac85a');
        }
      };
      const willow = (x: number, base: number, s: number) => {
        if (bareTrees) {
          bareBg(p, x, base, 18 * s);
          return;
        }
        const hh = Math.round(10 * s);
        p(x, base - hh, 3, hh, '#5a4a30');
        const cw = Math.round(10 * s);
        for (let r = 0; r < Math.round(8 * s); r++) {
          const w = Math.round(Math.sin(((r + 1) / (8 * s)) * Math.PI * 0.6) * cw);
          p(x + 1 - w, base - hh - Math.round(6 * s) + r, w * 2, 1, '#5a8a3a');
        }
        for (let i = -cw; i < cw; i += 2) {
          const l = Math.round((5 + ((i * 7) & 7)) * s);
          p(x + 1 + i, base - hh - Math.round(2 * s), 1, l, i % 4 ? '#6a9a44' : '#4a7a34');
        }
      };
      const oak = (x: number, base: number, s: number) => {
        const hh = Math.round(8 * s);
        p(x, base - hh, 2, hh, '#4a3420');
        const r = Math.round(7 * s);
        for (let yy = -r; yy < r; yy++) {
          const w = Math.round(Math.sqrt(r * r - yy * yy));
          p(x + 1 - w, base - hh - r + yy, w * 2, 1, yy < -r / 2 ? '#5a9a44' : '#3e7a36');
        }
      };
      for (let i = 0; i < 0; i++) {
        const x = 6 + Math.floor(R() * 490);
        if (x > 236 && x < 292) continue;
        const base = B - hillY(x) + 4 + Math.floor(R() * Math.max(1, hillY(x) - 14)),
          k = R();
        if (k < 0.45) birch(x, base, 0.8 + R() * 0.5);
        else if (k < 0.7) willow(x, base, 0.8 + R() * 0.4);
        else oak(x, base, 0.8 + R() * 0.5);
      }
      for (let i = 0; i < 22; i++) {
        const x = 560 + Math.floor(R() * 220),
          base = B - hillY(x) + 3;
        if (nearPath(x, base, 10, 26)) continue;
        if (R() < 0.5) birch(x, base, 0.8);
        else willow(x, base, 0.8);
      }
    }
    const my2 = B - hillY(mx);
    line(mx + 66, B - 1, mx + 46, B - 12);
    line(mx + 46, B - 12, mx + 58, B - 24);
    line(mx + 58, B - 24, mx + 30, B - 38);
    line(mx + 30, B - 38, mx + 14, B - 50);
    line(mx + 14, B - 50, mx + 4, B - 56);
    line(mx + 30, B - 38, mx + 52, B - 56);
    line(mx + 52, B - 56, mx + 66, B - 68);
    line(mx + 66, B - 68, mx + 78, B - 78);
    for (const px of [mx - 30, mx - 20, mx + 22]) pine(px, B - hillY(px) + 5, 24);
    p(mx - 9, my2 - 4, 18, 6, '#9a9a9a');
    p(mx - 6, my2 - 16, 12, 12, '#b0b0b0');
    p(mx - 6, my2 - 16, 12, 1, '#d0d0d0');
    p(mx - 4, my2 - 12, 8, 4, '#7a7a7a');
    p(mx - 1, my2 - 32, 3, 16, '#4a4a52');
    p(mx - 6, my2 - 27, 13, 3, '#4a4a52');
    p(mx - 11, my2, 4, 2, '#e84a6a');
    p(mx + 6, my2, 4, 2, '#f2c14e');
    /* плато с крутыми домами */
    const house2 = (x: number, base: number, c: string, rc: string) => {
      const w = 20,
        hh = 19;
      gable(x - 1, w + 2, base - hh - 8, 8, rc);
      p(x, base - hh, w, hh, c);
      p(x, base - hh, w, 1, '#ffffff40');
      p(x, base - 10, w, 1, '#00000030');
      for (let r = 0; r < hh; r += 3) p(x, base - hh + r, w, 1, '#00000014');
      for (const wx of [2, 13]) {
        win(x + wx, base - hh + 2, R() < 0.5);
        win(x + wx, base - 8, R() < 0.5);
      }
      p(x + 8, base - 7, 4, 7, '#6a4a2a');
      p(x + w - 5, base - hh - 10, 2, 4, '#7a4a3a');
    };
    const pcol = ['#e8dcc0', '#d8b878', '#c8c8c0', '#e0c0a8', '#a8c0a0'],
      prf = ['#7a3a2a', '#5a5a66', '#8a4a3a', '#6a6a74'];
    /* Kalnu iela: дальний ряд домов, ближний ряд и улица, спуск к главной улице */
    {
      const rd = (x0: number, y0: number, x1: number, y1: number) => {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(x0 + ((x1 - x0) * i) / n),
            y = Math.round(y0 + ((y1 - y0) * i) / n);
          PP.push([x, y]);
          p(x - 3, y, 7, 3, '#6e6a60');
          p(x - 2, y, 5, 2, '#a8a294');
          p(x - 1, y, 3, 1, '#c4beb0');
        }
      };
      for (let x = 576; x < 722; x++) {
        const e = Math.min(x - 576, 722 - x, 22);
        p(x, B - hillY(x) - Math.round(e * 0.95), 1, Math.round(e * 0.95) + 1, '#447a3c');
      }
      const uphill: [number, string, string][] = [
        [588, '#e0c0a8', '#8e9092'],
        [616, '#c8c8c0', '#8a3a2e'],
        [648, '#d8c890', '#4a7a5a'],
        [680, '#a8b8c8', '#7e8284'],
        [706, '#e8dcc0', '#8a3a2e'],
      ];
      for (const [x, c, rc] of uphill) house(x, B - hillY(x + 7) - 20, 13, c, rc);
      [598, 628, 658, 688].forEach((x, i) => {
        house2(x, B - hillY(x + 10) + 1, pcol[i % 5], prf[i % 4]);
      });
      const ty = (x: number) => B - hillY(x) + 3;
      for (let x = 712; x < 958; x += 2) rd(x, ty(x), x + 2, ty(x + 2));
      {
        const L: Plant[] = [];
        for (let i = 0; i < 260; i++) {
          const x = 582 + Math.floor(R() * 136),
            b = B - hillY(x) + 4 + Math.floor(R() * 18);
          L.push([x, b, 0.35 + R() * 0.22, KIND()]);
        }
        L.sort((a, b) => a[1] - b[1]);
        for (const [x, b, s, k] of L) T5[k](x, b, s);
      }
    }
    {
      const dtree = (x: number, base: number, s: number) => {
        if (bareTrees) {
          bareBg(p, x, base, 22 * s);
          return;
        }
        p(x - 1, base - 9 * s, 3, 9 * s, '#4a3420');
        p(x - 7 * s, base - 17 * s, 14 * s, 10 * s, '#3a7a3a');
        p(x - 5 * s, base - 20 * s, 10 * s, 4 * s, '#3a7a3a');
        p(x - 4 * s, base - 18 * s, 5 * s, 2, '#5a9a4a');
        p(x + 2 * s, base - 12 * s, 4 * s, 2, '#2a5a2a');
      };
      [594, 624, 654, 684, 714].forEach((x, i) => dtree(x, B - hillY(x) + 2, i % 2 ? 0.9 : 1));
      {
        const L: Plant[] = [];
        for (let i = 0; i < 2800; i++) {
          let x = 536 + Math.floor(R() * 252);
          const hy = hillY(x),
            pl = x > 590 && x < 722;
          const b = pl ? B - hy + 22 + Math.floor(R() * (hy - 22)) : B - hy + 4 + Math.floor(R() * Math.max(1, hy - 6)),
            s = 0.65 + R() * 0.45;
          if (nearPath(x, b, 9 * s + 4, 30 * s + 6)) continue;
          L.push([x, b, s, KIND()]);
        }
        L.sort((a, b) => a[1] - b[1]);
        for (const [x, b, s, k] of L) T5[k](x, b, s);
      }
    }
    {
      for (let i = 0; i < 260; i++) {
        const x = 538 + Math.floor(R() * 247);
        const hy = hillY(x);
        const b =
          x > 594 && x < 718
            ? B - hy + 18 + Math.floor(R() * (hy - 18))
            : B - hy + 4 + Math.floor(R() * Math.max(1, hy - 6));
        if (nearPath(x, b, 9, 12)) continue;
        bush(x, b, 3 + Math.floor(R() * 3));
      }
    }
    /* пара домов между горой с домами и улицей */
    {
      const hs: [number, number, string, string][] = [
        [738, 20, '#d8c890', '#5a5a66'],
        [770, 19, '#a8b8c8', '#7a3a2a'],
      ];
      for (const [x, w, c, rc] of hs) {
        house(x, B - hillY(x + w / 2) + 2, w, c, rc);
        bush(x - 4, B - hillY(x) + 2, 4);
      }
    }
    /* дома пониже, но на возвышенности */
    const cols = ['#e8c878', '#6a9a6a', '#a0704a', '#7a9ab8', '#e4e0d4', '#c88a6a'],
      roofs = ['#7a3a2a', '#5a5a66', '#6a6a74'];
    [796, 834, 872, 910, 944].forEach((x, i) => {
      house(x, B - hillY(x + 9) + 2, 18, cols[(i + 3) % 6], roofs[(i + 1) % 3]);
      bush(x + 24, B - hillY(x + 24) + 2, 3);
    });
  });
}
export const mkAugu2 = () =>
  makeSprite(1320, 104, (p) => {
    const R = seededRandom(301),
      H2 = 104;
    const gY = (x: number) => Math.round(66 + Math.sin(x / 90) * 6 + Math.sin(x / 37) * 3);
    const cols = ['#d8c890', '#a8b8c8', '#e0d4c0', '#c8a078', '#b0c8a0', '#e8c8b0', '#c8c8c8'],
      rfs = [
        ['#8e9092', '#6e7072'],
        ['#4a7a5a', '#3a5e46'],
        ['#8a3a2e', '#6a2a22'],
        ['#7e8284', '#62666a'],
        ['#3e5a7a', '#2e4460'],
      ];
    for (let x = 0; x < 1320; x++) {
      const g = gY(x);
      p(x, g, 1, H2 - g, '#3e6c38');
      p(x, g, 1, 1, '#5a8a44');
    }
    const tree = (x: number, s: number) => {
      if (bareTrees) {
        bareBg(p, x, gY(x) + 1, 32 * s);
        return;
      }
      const B = gY(x) + 1,
        hh = Math.round(14 * s);
      p(x, B - hh, 3, hh, '#4a3420');
      const r = Math.round(10 * s);
      for (let yy = -r; yy < r; yy++) {
        const w = Math.round(Math.sqrt(r * r - yy * yy));
        p(x + 1 - w, B - hh - r + yy + 3, w * 2, 1, yy < -r / 2 ? '#5a9a44' : '#3a7034');
      }
    };
    const birch = (x: number, s: number) => {
      if (bareTrees) {
        bareBg(p, x, gY(x) + 1, 37 * s, { trunk: '#ecece4' });
        return;
      }
      const B = gY(x) + 1,
        hh = Math.round(30 * s);
      p(x, B - hh, 2, hh, '#ecece4');
      for (let y = B - hh + 2; y < B; y += 4) p(x, y, 2, 1, '#2a2a2a');
      for (let r = 0; r < Math.round(20 * s); r++) {
        const w = Math.round(Math.sin(((r + 1) / (20 * s)) * Math.PI) * 8 * s);
        p(x + 1 - w, B - hh - 6 + r, w * 2, 1, r % 3 ? '#7ab04a' : '#9ac85a');
      }
    };
    let x = 6;
    while (x < 1300) {
      const w = 34 + Math.floor(R() * 16),
        hh = Math.round(w * 0.55),
        rh = Math.round(w * 0.34),
        c = cols[Math.floor(R() * cols.length)],
        rf = rfs[Math.floor(R() * rfs.length)];
      let gmin = 99,
        gmax = 0;
      for (let xx = x; xx < x + w; xx++) {
        gmin = Math.min(gmin, gY(xx));
        gmax = Math.max(gmax, gY(xx));
      }
      const base = gmin + 1;
      p(x, base, w, gmax - gmin + 2, '#8a8478');
      p(x, base, w, 1, '#6a665e');
      for (let r = 0; r < rh; r++) {
        const half = Math.round((r / rh) * (w / 2 + 3));
        p(
          x + w / 2 - half,
          base - hh - rh + r,
          half * 2,
          1,
          bareTrees && r < rh * 0.65
            ? r < 1
              ? '#ffffff'
              : '#e8f0fa'
            : r < 1
              ? '#3a3a44'
              : r % 3 === 0
                ? rf[1]
                : rf[0],
        );
      }
      p(x, base - hh, w, hh, c);
      for (let r = 0; r < hh; r += 3) p(x, base - hh + r, w, 1, '#00000018');
      p(x + w - 3, base - hh, 3, hh, '#00000020');
      const win = (wx: number, wy: number) => {
        p(wx - 1, wy - 1, 7, 8, '#f4f0e8');
        p(wx, wy, 5, 6, R() < 0.55 ? '#ffd27a' : '#3a4466');
        p(wx + 2, wy, 1, 6, '#f4f0e8');
      };
      win(x + 4, base - hh + 4);
      win(x + w - 10, base - hh + 4);
      if (w > 40) win(x + w / 2 - 2, base - hh + 4);
      p(x + Math.floor(w * 0.7), base - hh - rh - 1, 3, 6, '#7a4a3a');
      for (let fx = x - 6; fx < x + w + 8; fx += 3) {
        const g = gY(fx);
        p(fx, g - 4, 1, 5, '#8a6a40');
        p(fx, g - 3, 3, 1, '#a07a4a');
      }
      const gap = 10 + Math.floor(R() * 30);
      const k = R();
      if (k < 0.4) birch(x + w + gap / 2, 0.9 + R() * 0.3);
      else if (k < 0.8) tree(x + w + gap / 2, 1 + R() * 0.4);
      for (let i = 0; i < 3; i++) {
        const bx = x + w + Math.floor(R() * gap),
          r = 2 + Math.floor(R() * 3),
          g = gY(bx);
        if (bareTrees) bareBg(p, bx, g + 1, r * 2 + 2);
        else {
          p(bx - r, g - r * 2 + 1, r * 2, r * 2, '#3a6a34');
          p(bx - r + 1, g - r * 2 + 1, r, 1, '#5a8a4a');
        }
      }
      x += w + gap;
    }
    p(0, 0, 1320, H2, '#5a6a9a22');
  });
export const AUGU2 = mkAugu2();
