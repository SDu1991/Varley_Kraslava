import { IMAGES, loadImage } from '@/game/assets';
import { context, makeSprite } from '@/game/core/pixels';

/* ---------- фонтан-ладья: четыре кадра воды и замёрзший зимний ---------- */
export const FOUNTAIN_FRAMES = [0, 1, 2, 3, 4].map(() => makeSprite(70, 66, () => {}));
const FOUNTAIN_SHEET = loadImage(IMAGES.fountain);
FOUNTAIN_SHEET.addEventListener('load', () =>
  FOUNTAIN_FRAMES.forEach((frame, i) => context(frame).drawImage(FOUNTAIN_SHEET, -i * 70, 0)),
);
