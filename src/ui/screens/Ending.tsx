import Box from '@mui/material/Box';
import { store } from '@/game/core/save';
import { endingsFound } from '@/game/engine/progress';
import { game } from '@/game/engine/state';
import { ENDINGS } from '@/game/levels/dialogues';
import { LEVEL_FOOD, LEVEL_NAMES } from '@/game/levels/index';
import { COLORS, u } from '@/theme';
import { Blink } from '@/ui/components/Blink';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { Screen } from '@/ui/components/Screen';
import { Speech } from '@/ui/components/Speech';
import { stars } from '@/ui/format';
import { useGame, useTranslate } from '@/ui/gameStore';

/** На каких уровнях осталась несобранная дичь и сколько её там. */
const missingFood = () =>
  LEVEL_FOOD.map((food, i) => ({
    name: LEVEL_NAMES[i],
    left: food.length ? 3 - Math.min(3, store.best[i]?.food ?? 0) : 0,
  })).filter((row) => row.left > 0);

function EndingCard() {
  const t = useTranslate();
  const { k, tot } = game.end;
  const missing = missingFood();
  return (
    <Screen sx={{ backgroundColor: '#0b081699' }}>
      <Panel
        sx={{
          width: u(264),
          minHeight: u(136),
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: u(4),
        }}
      >
        <GameText variant="body2" sx={{ color: 'text.secondary' }}>
          {`${t('Концовка')} ${k + 1} ${t('из')} 3`}
        </GameText>
        <GameText variant="h4" component="h2" sx={{ color: 'primary.main' }}>
          {`«${t(ENDINGS[k].n)}»`}
        </GameText>
        <GameText>{`${t('Дичи на столе:')} ${tot} ${t('из')} 21`}</GameText>
        {missing.length > 0 ? (
          <Box sx={{ color: COLORS.sky, width: 1, px: 6 }}>
            <GameText variant="body2" sx={{ textAlign: 'center', mb: 2 }}>
              Не хватает:
            </GameText>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: u(12) }}>
              {missing.map(({ name, left }) => (
                <GameText key={name} variant="body2">{`${t(name)}: ${left}`}</GameText>
              ))}
            </Box>
          </Box>
        ) : (
          <Box sx={{ color: COLORS.sky, textAlign: 'center' }}>
            <GameText>Собрано всё до крошки.</GameText>
            <GameText>Краслава гордится тобой!</GameText>
          </Box>
        )}
        <GameText variant="body2" sx={{ color: 'success.light' }}>
          {`${t('Открыто концовок:')} ${endingsFound()} ${t('из')} 3 · ${t('Концерт:')} ${stars(store.gig)}`}
        </GameText>
        <Blink keys="▲ / ПРОБЕЛ — в меню" touch="Нажми на экран — в меню" color="primary.main" />
      </Panel>
    </Screen>
  );
}

/** Финал: сначала гости разговаривают, потом карточка с итогом. */
export function Ending() {
  const card = useGame(() => !!game.end.card);
  const lineIndex = useGame(() => game.end.i);
  const shown = useGame(() => Math.floor(game.end.c));
  if (card) return <EndingCard />;
  return <Speech line={ENDINGS[game.end.k].b[lineIndex]} shown={shown} top={5} />;
}
