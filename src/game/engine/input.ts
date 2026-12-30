/* Кнопки игры: клавиатура и пальцы пишут сюда, а игра читает раз в кадр. */
import { isTouch } from '@/game/core/device';

/** l r u d — стрелки, j — прыжок, a — гитара. */
export type Button = 'l' | 'r' | 'u' | 'd' | 'j' | 'a';
type Press = Button | 'ok' | 'pause';

/** Зажато прямо сейчас. */
export const keys: Record<Button, number> = { l: 0, r: 0, u: 0, d: 0, j: 0, a: 0 };
/** Нажато в этом кадре. */
export const pressed: Record<Press, number> = { l: 0, r: 0, u: 0, d: 0, j: 0, a: 0, ok: 0, pause: 0 };

export function clearPressed() {
  for (const k in pressed) pressed[k as Press] = 0;
}
export function releaseKeys() {
  for (const k in keys) keys[k as Button] = 0;
}
export function press(button: Button) {
  if (!keys[button]) pressed[button] = 1;
  keys[button] = 1;
  if (button === 'j') pressed.ok = 1;
}
export function release(button: Button) {
  keys[button] = 0;
}

/** Вибрация телефона. */
export const buzz = (ms: number) => {
  if (isTouch()) navigator.vibrate?.(ms);
};
