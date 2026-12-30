import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import { LANGS, langIndex } from '@/game/core/i18n';
import { openAlbum } from '@/game/engine/album';
import { openGig } from '@/game/engine/gig';
import { openLang } from '@/game/engine/language';
import { isLocked, menuRows, playLevel } from '@/game/engine/menu';
import { SEASONS, openSeason, season } from '@/game/engine/season';
import { LEVEL_NAMES } from '@/game/levels/index';
import { COLORS } from '@/theme';
import { useGame, useTranslate } from '@/ui/gameStore';
import { levelScore } from '@/ui/screens/TitleMenu';

const wide = { gridColumn: '1 / -1', '&, &:hover': { backgroundColor: COLORS.violetLight } };
const wine = { '&, &:hover': { backgroundColor: COLORS.wine } };

/** Меню крупными кнопками под игрой, когда телефон стоит вертикально. */
export function LevelList() {
  const t = useTranslate();
  const now = useGame(() => season);
  const language = useGame(() => langIndex);
  return (
    <Box
      component="nav"
      sx={{
        flex: 1,
        minHeight: 0,
        overflow: 'auto',
        touchAction: 'pan-y',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gridAutoRows: 'minmax(50px, 64px)',
        gap: 1,
        p: '8px 14px 16px',
        alignContent: 'start',
      }}
    >
      <Button onClick={openSeason} sx={wide}>{`${t('Сезон:')} ${t(SEASONS[now].n)} — ${t('сменить')}`}</Button>
      <Button onClick={openLang} sx={wide}>{`${t('Язык:')} ${LANGS[language].name} — ${t('сменить')}`}</Button>
      <Button onClick={openAlbum} sx={wine}>
        {t('Альбом')}
      </Button>
      <Button onClick={() => openGig(1)} sx={wine}>
        {t('Репетиция')}
      </Button>
      {Array.from({ length: menuRows() }, (_, i) => (
        <Button
          key={i}
          disabled={isLocked(i)}
          onClick={() => playLevel(i)}
          sx={{ justifyContent: 'space-between', textAlign: 'start', px: 1.25, backgroundColor: COLORS.violet }}
        >
          <span>{`${i + 1} ${t(LEVEL_NAMES[i])}`}</span>
          <Box component="span" sx={{ color: 'primary.main', whiteSpace: 'nowrap' }}>
            {levelScore(i)}
          </Box>
        </Button>
      ))}
    </Box>
  );
}
