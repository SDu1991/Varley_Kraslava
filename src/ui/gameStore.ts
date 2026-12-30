/* Мост между игрой и React. Игра живёт сама по себе и меняет свои объекты 60 раз в секунду.
   После каждого кадра она зовёт publish(), а компоненты спрашивают только то, что им нужно:
   useGame(() => player.hp) перерисует компонент, лишь когда изменится здоровье. */
import { useSyncExternalStore } from 'react';
import { isTouch, onTouchChange } from '@/game/core/device';
import { langIndex, translate } from '@/game/core/i18n';

type Listener = () => void;
type Primitive = string | number | boolean | null | undefined;

const listeners = new Set<Listener>();
const subscribe = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function publish() {
  for (const listener of listeners) listener();
}

/** Значение из игры. Только простое (число, строка, флаг): по нему React видит, что что-то изменилось. */
export const useGame = <T extends Primitive>(select: () => T): T => useSyncExternalStore(subscribe, select);

/** Перевод на выбранный язык. Компонент перерисуется, когда язык сменят. */
export function useTranslate() {
  useGame(() => langIndex);
  return translate;
}

/** Играют пальцами: нужны кнопки на экране. */
export const useTouch = () => useSyncExternalStore(onTouchChange, isTouch);

/** Вызывать функцию после каждого кадра игры. */
export const onFrame = subscribe;
