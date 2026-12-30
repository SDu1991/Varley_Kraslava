import { ctx, pixelScale } from '@/game/core/canvas';
import { HEBREW, langIndex, translate } from '@/game/core/i18n';
import { PAL } from '@/game/core/palette';

const FONT = 'Handjet,system-ui,sans-serif';
/* буква набрана из клеток: 17 на высоту шрифта. Размер подгоняем так, чтобы клетка ложилась ровно на точки экрана */
const fontPx = (sz: number) =>
  (17 * Math.max(1, Math.round((2 * sz * (sz < 8 ? 1.62 : 1.56) * pixelScale) / 17) / 2)) / pixelScale;
const fontFor = (sz: number) => '700 ' + fontPx(sz) + 'px ' + FONT;
export const textWidth = (s: string, sz = 8) => {
  ctx.font = fontFor(sz);
  return ctx.measureText(translate(s)).width;
};
/* перенос строк: одинаковой длины, без одинокого слова в конце */
const balanceCache = new Map<string, string[]>();
export const balanceLines = (l: string[], sz: number, max: number): string[] => {
  if (langIndex === 2) return l;
  const k = langIndex + '|' + pixelScale + '|' + sz + '|' + l[0] + l.length + l[l.length - 1];
  const ready = balanceCache.get(k);
  if (ready) return ready;
  const q = l.join(' ');
  let o = wrapText(q, max, sz);
  if (o.length > 1)
    for (let m = max - 6; m > max * 0.45; m -= 6) {
      const c = wrapText(q, m, sz);
      if (c.length > o.length || c.some((x) => textWidth(x, sz) > m)) break;
      o = c;
    }
  if (document.fonts.status === 'loaded') balanceCache.set(k, o);
  return o;
};
/* ---------- отрисовка ---------- */
/** В этом шрифте ноль с точкой похож на восьмёрку, поэтому вместо него буква O. */
export const displayText = (s: string) =>
  HEBREW.test(s)
    ? s.replace(/[\d:/]*0[\d:/]*/g, (m) => '\u2066' + m.replace(/0/g, 'O') + '\u2069')
    : s.replace(/0/g, 'O');
export function drawText(
  s: string,
  x: number,
  y: number,
  col = PAL.w,
  al: 'left' | 'center' | 'right' = 'left',
  sz = 8,
  sh = true,
) {
  s = translate(s);
  ctx.direction = HEBREW.test(s) ? 'rtl' : 'ltr';
  s = displayText(s);
  ctx.font = fontFor(sz);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (al !== 'left') {
    const w = ctx.measureText(s).width;
    x -= al === 'center' ? w / 2 : w;
  }
  x = Math.round(x * pixelScale) / pixelScale;
  y = Math.round((y + sz * 0.94) * pixelScale) / pixelScale;
  if (sh) {
    const q = fontPx(sz) / 17;
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 2;
    ctx.lineWidth = q * (sz < 8 ? 2 : 3);
    ctx.strokeStyle = PAL.k;
    ctx.strokeText(s, x, y);
    ctx.fillStyle = PAL.k;
    ctx.fillText(s, x + q, y + q);
  }
  ctx.fillStyle = col;
  ctx.fillText(s, x, y);
}
function wrapText(s: string, max: number, sz = 8) {
  s = translate(s);
  ctx.font = fontFor(sz);
  const w = s.split(' '),
    o: string[] = [];
  let l = '';
  for (const x of w) {
    const t = l ? l + ' ' + x : x;
    if (ctx.measureText(t).width > max && l) {
      o.push(l);
      l = x;
    } else l = t;
  }
  if (l) o.push(l);
  return o;
}
export function drawBox(x: number, y: number, w: number, h: number, bg = '#221a3d') {
  ctx.fillStyle = PAL.k;
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#f4ecd8';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
}
