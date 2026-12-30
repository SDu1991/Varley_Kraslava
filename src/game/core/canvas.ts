/* Экран игры: 320×180 точек. Сам холст живёт здесь, а React только ставит его на страницу. */
import { context } from '@/game/core/pixels';

export const VIEW_W = 320;
export const VIEW_H = 180;
/** Клетка уровня и ряд, где лежит земля. */
export const TILE = 16;
export const GROUND_ROW = 9;

export const canvas = document.createElement('canvas');
export const ctx = context(canvas);

/** Во сколько раз холст плотнее игровых точек: чем больше экран, тем чётче буквы. */
export let pixelScale = 0;
export function fitCanvas() {
  const wanted = Math.ceil(((canvas.clientWidth || 960) * (window.devicePixelRatio || 1)) / VIEW_W - 0.05);
  const k = Math.max(2, Math.min(5, wanted));
  if (k !== pixelScale) {
    pixelScale = k;
    canvas.width = VIEW_W * k;
    canvas.height = VIEW_H * k;
  }
  ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
  ctx.imageSmoothingEnabled = false;
}

/* Спрайты всегда встают ровно на игровые точки, иначе пиксели «плывут». */
type DrawImage = (image: CanvasImageSource, ...at: number[]) => void;
const nativeDraw = CanvasRenderingContext2D.prototype.drawImage as unknown as DrawImage;
export const rawDraw: DrawImage = (image, ...at) => {
  if (at.length < 5) {
    at[0] = Math.round(at[0]);
    at[1] = Math.round(at[1]);
  }
  nativeDraw.call(ctx, image, ...at);
};
/** Подменить рисование картинок: так сезоны перекрашивают мир. */
export function setDrawImage(draw: DrawImage) {
  ctx.drawImage = draw as typeof ctx.drawImage;
}
setDrawImage(rawDraw);

fitCanvas();
