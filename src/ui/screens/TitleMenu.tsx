import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import Stack from '@mui/material/Stack';
import { LANGS, langIndex } from '@/game/core/i18n';
import { store } from '@/game/core/save';
import { openAlbum } from '@/game/engine/album';
import { openGig } from '@/game/engine/gig';
import { openLang } from '@/game/engine/language';
import { CONCERT, isLocked, menuRows, playLevel } from '@/game/engine/menu';
import { endingsFound } from '@/game/engine/progress';
import { SEASONS, openSeason, season } from '@/game/engine/season';
import { game } from '@/game/engine/state';
import { LEVEL_FOOD, LEVEL_NAMES } from '@/game/levels/index';
import { COLORS, textOutline, u } from '@/theme';
import { Blink } from '@/ui/components/Blink';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { Screen } from '@/ui/components/Screen';
import { useGame, useTouch, useTranslate } from '@/ui/gameStore';
import { usePortrait } from '@/ui/hooks/usePortrait';

/** Чем похвастаться рядом с уровнем: звёзды за дичь, у концерта — открытые концовки. */
export function levelScore(i: number) {
  if (i === CONCERT) return `${endingsFound()}/3`;
  const best = store.best[i];
  if (!best) return '';
  return LEVEL_FOOD[i].length ? '★'.repeat(best.food) : '✓';
}

function LevelRow({ i, tall }: { i: number; tall: boolean }) {
  const selected = useGame(() => game.menuIndex === i);
  const t = useTranslate();
  return (
    <ListItemButton
      component="button"
      selected={selected}
      disabled={isLocked(i)}
      onClick={() => playLevel(i)}
      sx={{ height: u(tall ? 18 : 9.8), px: 3, border: 0, font: 'inherit', justifyContent: 'space-between' }}
    >
      <GameText component="span" noWrap sx={{ color: selected ? 'primary.main' : 'inherit', lineHeight: 1.2 }}>
        {`${i + 1} ${t(LEVEL_NAMES[i])}`}
      </GameText>
      <GameText component="span" variant="body2" sx={{ color: 'primary.main' }}>
        {levelScore(i)}
      </GameText>
    </ListItemButton>
  );
}

const TOOLS = [
  { hotkey: 'C', open: openSeason },
  { hotkey: 'L', open: openLang },
  { hotkey: 'B', open: openAlbum },
  { hotkey: 'G', open: () => openGig(1) },
];

export function TitleMenu() {
  const touch = useTouch();
  const portrait = usePortrait();
  const phoneUpright = touch && portrait;
  const names = [SEASONS[season].n, LANGS[langIndex].name, 'Альбом', 'Репетиция'];
  useGame(() => `${season} ${langIndex} ${game.mode}`);
  return (
    <Screen sx={{ justifyContent: 'flex-start', pt: 8 }}>
      <GameText
        variant="h1"
        component="h2"
        sx={{ color: 'primary.main', textShadow: `${u(2)} ${u(2)} 0 #6a2a1a`, lineHeight: 0.85 }}
      >
        ВАРЛЕЙ
      </GameText>
      {(!touch || portrait) && <GameText sx={{ textShadow: textOutline, mt: 2 }}>ПОХОД ЗА ДИЧЬЮ №3</GameText>}
      {phoneUpright ? (
        <Box sx={{ mt: 'auto', mb: 6, textShadow: textOutline }}>
          <Blink keys="" touch="Выбери уровень внизу" />
        </Box>
      ) : (
        <>
          <Panel sx={{ width: u(300), mt: touch ? 3 : 4, px: 2, py: 1, backgroundColor: `${COLORS.panel}ee` }}>
            {!touch && (
              <GameText variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                Выбери уровень:
              </GameText>
            )}
            <List
              disablePadding
              sx={{
                display: 'grid',
                gridAutoFlow: 'column',
                gridTemplateRows: 'repeat(6, auto)',
                gridTemplateColumns: '1fr 1fr',
                columnGap: u(3),
              }}
            >
              {Array.from({ length: menuRows() }, (_, i) => (
                <LevelRow key={i} i={i} tall={touch} />
              ))}
            </List>
          </Panel>
          <Stack direction="row" spacing={4} sx={{ mt: touch ? 5 : 'auto', mb: touch ? 0 : 3 }}>
            {TOOLS.map(({ hotkey, open }, i) => (
              <Button
                key={hotkey}
                onClick={open}
                sx={{ gap: u(3), px: 5, py: touch ? 3.5 : 2, backgroundColor: i === 3 ? COLORS.wine : COLORS.violet }}
              >
                {!touch && (
                  <GameText variant="body2" component="span" sx={{ color: 'text.secondary' }}>
                    {hotkey}
                  </GameText>
                )}
                {i === 0 && <Box sx={{ width: u(6), height: u(7), backgroundColor: SEASONS[season].c }} />}
                <GameText component="span" sx={{ color: i === 1 ? 'primary.main' : 'inherit' }}>
                  {names[i]}
                </GameText>
              </Button>
            ))}
          </Stack>
          {!touch && (
            <Box sx={{ mb: 2.5, textShadow: textOutline }}>
              <Blink keys="ПРОБЕЛ — начать   стрелки — выбор" touch="" />
            </Box>
          )}
        </>
      )}
    </Screen>
  );
}
