import { random } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { particles, popups } from '@/game/engine/state';

export function popup(x: number, y: number, s: string, col = PAL.w) {
  popups.push({ x, y, s, col, t: 70 });
}
export function puff(x: number, y: number, n: number, col: string, sp = 1.2, up = 1, g = 0.08) {
  for (let i = 0; i < n; i++)
    particles.push({ x, y, vx: random(-sp, sp), vy: random(-sp * up, sp * 0.3), t: random(18, 34), col, g });
}
export const dust = (x: number, y: number, n: number) => {
  for (let i = 0; i < n; i++)
    particles.push({
      x: x + random(-4, 4),
      y: y - 1,
      vx: random(-0.6, 0.6),
      vy: random(-0.5, -0.1),
      t: random(10, 18),
      col: '#e8e0d0',
      g: 0,
    });
};
