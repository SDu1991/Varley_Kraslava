import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { context } from '@/game/core/pixels';
import { SEASONS, pickSeason, season } from '@/game/engine/season';
import { CARD_H, CARD_W, drawSeasonCard } from '@/game/render/seasonCard';
import type { SeasonIndex } from '@/game/types';
import { COLORS, u } from '@/theme';
import { Blink } from '@/ui/components/Blink';
import { GameText } from '@/ui/components/GameText';
import { Screen } from '@/ui/components/Screen';
import { onFrame, useGame } from '@/ui/gameStore';

/** Маленький живой пейзаж: в нём идёт снег или летят листья. */
function Landscape({ season }: { season: SeasonIndex }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const g = context(ref.current);
    return onFrame(() => drawSeasonCard(g, season));
  }, [season]);
  return (
    <Box
      component="canvas"
      ref={ref}
      width={CARD_W}
      height={CARD_H}
      aria-hidden
      sx={{ display: 'block', width: u(CARD_W), height: u(CARD_H), imageRendering: 'pixelated' }}
    />
  );
}

export function SeasonPicker() {
  const selected = useGame(() => season);
  return (
    <Screen sx={{ gap: u(12) }}>
      <GameText variant="h3" component="h2" sx={{ color: 'primary.main' }}>
        Какое время года?
      </GameText>
      <Stack direction="row" spacing={8}>
        {SEASONS.map((item, i) => (
          <Button
            key={item.n}
            aria-pressed={i === selected}
            onClick={() => pickSeason(i as SeasonIndex)}
            sx={{
              p: 0,
              flexDirection: 'column',
              overflow: 'hidden',
              backgroundColor: COLORS.night,
              '&[aria-pressed=true]': { transform: `translateY(${u(-3)})`, color: 'primary.main' },
            }}
          >
            <Landscape season={i as SeasonIndex} />
            <GameText sx={{ py: 3 }}>{item.n}</GameText>
          </Button>
        ))}
      </Stack>
      <Blink keys="← → — выбор   ПРОБЕЛ — дальше" touch="Нажми на картинку" />
    </Screen>
  );
}
