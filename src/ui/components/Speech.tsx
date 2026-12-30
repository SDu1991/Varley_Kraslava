import Stack from '@mui/material/Stack';
import { HEBREW } from '@/game/core/i18n';
import type { Line } from '@/game/types';
import { COLORS, u } from '@/theme';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { useTranslate } from '@/ui/gameStore';
import { keyframes } from '@mui/material/styles';

const VOICES: Record<string, string> = {
  Варлей: COLORS.sky,
  Сосед: COLORS.orange,
  Петрович: '#e8e8e0',
  Граф: COLORS.ice,
  Сом: COLORS.ice,
  Рокер: COLORS.green,
};
const next = keyframes`0%, 49% { opacity: 1 } 50%, 100% { opacity: 0 }`;

/** Реплика: кто говорит и сколько букв уже напечаталось. */
export function Speech({ line: [who, words], shown, top }: { line: Line; shown: number; top?: number }) {
  const t = useTranslate();
  const text = t(words);
  const rtl = HEBREW.test(text);
  return (
    <Panel
      dir={rtl ? 'rtl' : 'ltr'}
      sx={{
        position: 'absolute',
        left: u(10),
        width: u(300),
        minHeight: u(top === undefined ? 48 : 44),
        ...(top === undefined ? { bottom: u(8) } : { top: u(top) }),
        px: 7,
        py: 4,
      }}
    >
      <Stack spacing={2}>
        <GameText sx={{ color: VOICES[who] ?? 'primary.main' }}>{who}</GameText>
        <GameText>{text.slice(0, shown)}</GameText>
      </Stack>
      {shown >= text.length && (
        <GameText
          aria-hidden
          sx={{
            position: 'absolute',
            insetInlineEnd: u(6),
            bottom: u(3),
            color: 'primary.main',
            animation: `${next} 0.7s linear infinite`,
          }}
        >
          {rtl ? '◀' : '▶'}
        </GameText>
      )}
    </Panel>
  );
}
