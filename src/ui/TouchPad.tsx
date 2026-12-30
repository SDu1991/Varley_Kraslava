import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { SxProps, Theme } from '@mui/material/styles';
import { audioInit } from '@/game/core/audio';
import { enableTouch } from '@/game/core/device';
import { buzz, press, release, type Button } from '@/game/engine/input';
import { game } from '@/game/engine/state';
import { COLORS } from '@/theme';
import { useGame, useTranslate } from '@/ui/gameStore';

const ARROWS: Button[] = ['l', 'r', 'u', 'd'];
const ACTIONS: Button[] = ['j', 'a'];
/** Палец чуть промахнулся мимо кнопки — всё равно считается. */
const REACH = 30;

interface Finger {
  button: Button | null;
  /** палец ездит только по своей стороне: слева стрелки, справа прыжок и гитара */
  side: Button[];
}
const LOOK: Record<Button, { sign: string; label: string; word?: string; colour?: [string, string] }> = {
  u: { sign: '▲', label: 'Вверх' },
  l: { sign: '◀', label: 'Влево' },
  r: { sign: '▶', label: 'Вправо' },
  d: { sign: '▼', label: 'Вниз' },
  j: { sign: '▲', label: 'прыжок', word: 'прыжок', colour: [COLORS.red, '#ee5a5a'] },
  a: { sign: '♪', label: 'гитара', word: 'гитара', colour: [COLORS.blue, '#4a7af0'] },
};

/** Кнопки для пальцев. Каждый палец держит одну кнопку и может съехать с неё на соседнюю. */
export function TouchPad({ sx, padSx }: { sx: SxProps<Theme>; padSx: { arrows: object; actions: object } }) {
  const t = useTranslate();
  const nodes = useRef<Partial<Record<Button, HTMLButtonElement | null>>>({});
  const fingers = useRef(new Map<number, Finger>());
  const heldNow = useRef(new Set<Button>());
  const [held, setHeld] = useState<ReadonlySet<Button>>(new Set());

  /** Сравнить, что под пальцами сейчас и что было, и передать разницу игре. */
  const sync = useCallback(() => {
    const next = new Set<Button>();
    for (const { button } of fingers.current.values()) if (button) next.add(button);
    for (const button of heldNow.current) if (!next.has(button)) release(button);
    for (const button of next)
      if (!heldNow.current.has(button)) {
        press(button);
        buzz(8);
      }
    heldNow.current = next;
    setHeld(next);
  }, []);
  const letGo = useCallback(() => {
    fingers.current.clear();
    sync();
  }, [sync]);

  const nearest = (x: number, y: number, side: Button[]) => {
    let best: Button | null = null;
    let least = REACH;
    for (const button of side) {
      const box = nodes.current[button]?.getBoundingClientRect();
      if (!box?.width) continue;
      const away = Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
      const fromCentre = Math.hypot(x - (box.left + box.right) / 2, y - (box.top + box.bottom) / 2);
      if (away < REACH && away + fromCentre * 0.01 < least) {
        least = away + fromCentre * 0.01;
        best = button;
      }
    }
    return best;
  };

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const finger = fingers.current.get(e.pointerId);
      if (!finger) return;
      const button = nearest(e.clientX, e.clientY, finger.side);
      if (button === finger.button) return;
      finger.button = button;
      sync();
    };
    const up = (e: PointerEvent) => {
      if (fingers.current.delete(e.pointerId)) sync();
    };
    const portrait = window.matchMedia('(orientation: portrait)');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', letGo);
    portrait.addEventListener('change', letGo);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('blur', letGo);
      portrait.removeEventListener('change', letGo);
      letGo();
    };
  }, [sync, letGo]);

  // новый экран, разговор или киоск: кнопки отпускаются
  const scene = useGame(() => `${game.mode}${!!game.dialog}${!!game.shop}`);
  useEffect(letGo, [scene, letGo]);

  const down = (e: React.PointerEvent) => {
    e.preventDefault();
    audioInit();
    if (e.pointerType === 'touch') enableTouch();
    const button = nearest(e.clientX, e.clientY, [...ARROWS, ...ACTIONS]);
    if (!button) return;
    if (e.target instanceof Element && e.target.hasPointerCapture(e.pointerId))
      e.target.releasePointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { button, side: ARROWS.includes(button) ? ARROWS : ACTIONS });
    sync();
  };

  const key = (button: Button) => {
    const { sign, label, word, colour = [COLORS.violet, COLORS.violetLight] } = LOOK[button];
    const on = held.has(button);
    return (
      <ButtonBase
        key={button}
        ref={(node: HTMLButtonElement | null) => {
          nodes.current[button] = node;
        }}
        aria-label={t(label)}
        tabIndex={-1}
        sx={{
          gridArea: button,
          flexDirection: 'column',
          border: `4px solid ${COLORS.black}`,
          borderRadius: word ? '50%' : '16px',
          backgroundColor: colour[on ? 1 : 0],
          boxShadow: `0 ${on ? 1 : 5}px 0 ${COLORS.black}`,
          transform: on ? 'translateY(4px)' : 'none',
          fontSize: word ? 21 : 18,
          touchAction: 'none',
          pointerEvents: 'auto',
        }}
      >
        {sign}
        {word && <Typography sx={{ fontSize: 12.5, lineHeight: 1 }}>{t(word)}</Typography>}
      </ButtonBase>
    );
  };
  return (
    <Box onPointerDown={down} sx={sx}>
      <Box sx={{ display: 'grid', ...padSx.arrows }}>{ARROWS.map(key)}</Box>
      <Box sx={{ display: 'grid', ...padSx.actions }}>{ACTIONS.map(key)}</Box>
    </Box>
  );
}
