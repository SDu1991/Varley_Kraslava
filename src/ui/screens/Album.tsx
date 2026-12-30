import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { store } from '@/game/core/save';
import {
  ALBUM_TABS,
  CREATURES,
  TROPHIES,
  albumFacts,
  albumSelect,
  albumTab,
  closeAlbum,
  silhouette,
} from '@/game/engine/album';
import { game } from '@/game/engine/state';
import { LEVEL_NAMES } from '@/game/levels/index';
import { PETROVICH } from '@/game/sprites/creatures';
import type { Picture } from '@/game/types';
import { COLORS, u } from '@/theme';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { Screen } from '@/ui/components/Screen';
import { Sprite } from '@/ui/components/Sprite';
import { useGame, useTouch, useTranslate } from '@/ui/gameStore';

/** Одна клетка альбома и то, что о ней написано внизу. */
interface Card {
  id: string;
  found: boolean;
  title: string;
  about: string[];
  /** звёзды или счёт под описанием */
  score?: string;
  /** табличка: номер уровня. Остальное — картинка */
  level?: number;
  answered?: boolean;
  picture?: Picture;
}
type Translate = (text: string) => string;

const factCards = (t: Translate): Card[] =>
  albumFacts().map((fact) => {
    const found = !!store.al[fact.id];
    const where = `${t('Табличка стоит на уровне:')} ${fact.l + 1} ${t(LEVEL_NAMES[fact.l])}`;
    return {
      id: fact.id,
      found,
      level: fact.l,
      answered: !!store.qz[fact.id],
      title: found ? fact.t : 'Ещё не найдено',
      about: found ? fact.b : [where],
    };
  });
const creatureCards = (): Card[] =>
  CREATURES.map(([id, name, about, picture]) => {
    const found = !!store.seen[id];
    return {
      id,
      found,
      picture: picture(),
      title: found ? name : '???',
      about: [found ? about : 'Вы ещё не встречались.'],
    };
  });
const trophyCards = (t: Translate): Card[] =>
  TROPHIES.map((trophy) => {
    const found = !!trophy.ok();
    return {
      id: trophy.d,
      found,
      picture: trophy.im(),
      title: trophy.ending ? (found ? `«${t(trophy.t)}»` : '???') : trophy.t,
      about: [trophy.d],
      score: trophy.x?.(),
    };
  });
const cardsOf = (tab: number, t: Translate) => [factCards, creatureCards, trophyCards][tab](t);

const CELL = [
  { width: 28, height: 19 },
  { width: 37, height: 30 },
  { width: 54, height: 30 },
];

export function Album() {
  const t = useTranslate();
  const touch = useTouch();
  const tab = useGame(() => game.al.tab);
  const selected = useGame(() => game.al.sel);
  const cards = cardsOf(tab, t);
  const card = cards[selected];
  const cell = CELL[tab];
  return (
    <Screen sx={{ justifyContent: 'space-between', p: 6 }}>
      <Stack direction="row" spacing={5} role="tablist">
        {ALBUM_TABS.map((item, i) => (
          <Button
            key={item.n}
            role="tab"
            aria-selected={i === tab}
            aria-pressed={i === tab}
            onClick={() => albumTab(i)}
            sx={{ width: u(97), py: 3 }}
          >
            <GameText variant="body2" component="span">{`${t(item.n)} ${item.ok()}/${item.N()}`}</GameText>
          </Button>
        ))}
      </Stack>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${ALBUM_TABS[tab].c}, ${u(cell.width)})`,
          gridAutoRows: u(cell.height),
          gap: u(4),
        }}
      >
        {cards.map((item, i) => (
          <Button
            key={item.id}
            aria-pressed={i === selected}
            aria-label={t(item.title)}
            onClick={() => albumSelect(i)}
            sx={{
              p: 0,
              overflow: 'hidden',
              alignItems: (item.picture?.height ?? 0) > cell.height ? 'flex-start' : 'center',
              backgroundColor: item.found ? ((item.level ?? 0) % 2 ? '#3a5a3a' : '#4a3a7a') : '#1a1430',
            }}
          >
            {item.picture ? (
              <Sprite
                image={item.found ? item.picture : silhouette(item.picture)}
                sx={{ mt: item.picture === PETROVICH ? -10 : 0 }}
              />
            ) : (
              <GameText component="span" sx={{ color: item.found ? 'inherit' : 'text.disabled' }}>
                {item.found ? `${(item.level ?? 0) + 1}${item.answered ? '★' : ''}` : '?'}
              </GameText>
            )}
          </Button>
        ))}
      </Box>
      <Panel sx={{ width: u(300), minHeight: u(48), p: 4, backgroundColor: COLORS.board, textAlign: 'center' }}>
        <GameText sx={{ color: 'primary.main', mb: 1.5 }}>{card.title}</GameText>
        <GameText variant="body2" sx={{ textWrap: 'balance' }}>
          {card.about.map(t).join(' ')}
        </GameText>
        {card.score && <GameText sx={{ color: 'primary.main', mt: 1.5 }}>{card.score}</GameText>}
      </Panel>
      <Stack direction="row" sx={{ width: u(300), alignItems: 'center', justifyContent: 'space-between' }}>
        <GameText variant="body2" sx={{ color: 'text.secondary' }}>
          {touch ? '' : 'стрелки — выбор   X — раздел   ПРОБЕЛ — в меню'}
        </GameText>
        <Button onClick={closeAlbum} sx={{ backgroundColor: COLORS.violet, px: 10 }}>
          <GameText variant="body2" component="span">
            В меню
          </GameText>
        </Button>
      </Stack>
    </Screen>
  );
}
