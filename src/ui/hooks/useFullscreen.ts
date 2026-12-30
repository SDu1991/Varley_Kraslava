import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { isTouch } from '@/game/core/device';

const isPortrait = () => window.matchMedia('(orientation: portrait)').matches;
/** Повернуть экран умеют не все браузеры, и в типах TypeScript этого метода нет. */
type LockableOrientation = ScreenOrientation & { lock?: (side: 'landscape') => Promise<void> };

/** Полный экран. Телефон, положенный набок, раскрывается сам после первого касания. */
export function useFullscreen(target: RefObject<HTMLElement | null>, notify: (message: string) => void) {
  const [active, setActive] = useState(false);
  const openedByItself = useRef(false);
  const refused = useRef(false);

  const toggle = useCallback(async () => {
    refused.current = false;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
      return;
    }
    try {
      if (!target.current?.requestFullscreen) throw new Error('no fullscreen');
      await target.current.requestFullscreen({ navigationUI: 'hide' });
    } catch {
      notify(
        isTouch()
          ? 'Здесь полный экран закрыт. Поверни телефон набок: игра займёт всё окно.'
          : 'Браузер не разрешил полный экран.',
      );
      return;
    }
    if (!isTouch()) return;
    try {
      const orientation = screen.orientation as LockableOrientation;
      if (!orientation.lock) throw new Error('no lock');
      await orientation.lock('landscape');
    } catch {
      if (isPortrait()) notify('Поверни телефон набок');
    }
  }, [target, notify]);

  useEffect(() => {
    const open = () => {
      if (!isTouch() || isPortrait() || refused.current || document.fullscreenElement) return;
      if (!document.fullscreenEnabled || !target.current?.requestFullscreen) return;
      target.current.requestFullscreen({ navigationUI: 'hide' }).then(
        () => (openedByItself.current = true),
        () => {},
      );
    };
    const touchEnd = (e: PointerEvent) => {
      const button = e.target instanceof Element && e.target.closest('[data-fullscreen]');
      if (e.pointerType === 'touch' && !button) open();
    };
    const turned = () => {
      if (!isPortrait()) {
        refused.current = false;
        open();
      } else if (document.fullscreenElement && openedByItself.current) document.exitFullscreen().catch(() => {});
    };
    const changed = () => {
      setActive(!!document.fullscreenElement);
      if (document.fullscreenElement) return;
      openedByItself.current = false;
      if (!isPortrait()) refused.current = true; // закрыли сами: больше не навязываемся
    };
    const portrait = window.matchMedia('(orientation: portrait)');
    window.addEventListener('pointerup', touchEnd);
    portrait.addEventListener('change', turned);
    document.addEventListener('fullscreenchange', changed);
    return () => {
      window.removeEventListener('pointerup', touchEnd);
      portrait.removeEventListener('change', turned);
      document.removeEventListener('fullscreenchange', changed);
    };
  }, [target]);

  return { active, toggle };
}
