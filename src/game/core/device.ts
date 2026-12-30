/* Телефон или компьютер. Меняется на ходу: первое касание включает кнопки на экране. */
type Listener = () => void;
let touch = window.matchMedia('(pointer: coarse)').matches;
const listeners = new Set<Listener>();

export const isTouch = () => touch;

export function enableTouch() {
  if (touch) return;
  touch = true;
  listeners.forEach((fn) => fn());
}

export function onTouchChange(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
