import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { LANGS, langIndex } from '@/game/core/i18n';
import { pickLang } from '@/game/engine/language';
import { u } from '@/theme';
import { Blink } from '@/ui/components/Blink';
import { GameText } from '@/ui/components/GameText';
import { Screen } from '@/ui/components/Screen';
import { useGame, useTouch, useTranslate } from '@/ui/gameStore';

export function LanguagePicker() {
  const t = useTranslate();
  const touch = useTouch();
  const selected = useGame(() => langIndex);
  return (
    <Screen sx={{ gap: u(12) }}>
      <GameText variant="h3" component="h2" sx={{ color: 'primary.main' }}>
        {t('Язык:').replace(':', '')}
      </GameText>
      <Box
        sx={{
          display: 'grid',
          gridAutoFlow: 'column',
          gridTemplateRows: `repeat(4, ${u(20)})`,
          gridAutoColumns: u(132),
          rowGap: u(6),
          columnGap: u(9),
        }}
      >
        {LANGS.map((lang, i) => (
          <Button key={lang.code} lang={lang.code} aria-pressed={i === selected} onClick={() => pickLang(i)}>
            {lang.name}
          </Button>
        ))}
      </Box>
      {!touch && <Blink keys="← → — выбор   ПРОБЕЛ — дальше" touch="" />}
    </Screen>
  );
}
