import Stack from '@mui/material/Stack';
import { store } from '@/game/core/save';
import { game, level, stats } from '@/game/engine/state';
import { CLEAR_COMMENTS } from '@/game/levels/dialogues';
import { FOOD_IMAGES } from '@/game/sprites/food';
import { COLORS, u } from '@/theme';
import { Blink } from '@/ui/components/Blink';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { Rows } from '@/ui/components/Rows';
import { Screen } from '@/ui/components/Screen';
import { Sprite } from '@/ui/components/Sprite';
import { clock } from '@/ui/format';
import { useGame, useTranslate } from '@/ui/gameStore';

function headline() {
  if (level.boss === true) return 'Сосед побеждён!';
  if (level.boss) return 'Граф побеждён!';
  return level.ride ? 'Приехали!' : 'Уровень пройден!';
}

/** Итоги уровня. */
export function LevelClear() {
  const t = useTranslate();
  const ready = useGame(() => game.tick > 40);
  const outOf = (got: number, all: number) => `${got} ${t('из')} ${all}`;
  const food = stats.food.reduce((sum, n) => sum + n, 0);
  return (
    <Screen sx={{ backgroundColor: '#17112aee' }}>
      <Panel sx={{ width: u(240), minHeight: u(140), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <GameText variant="h4" component="h2" sx={{ color: 'primary.main', mb: 5 }}>
          {headline()}
        </GameText>
        <Rows
          rows={[
            ['Шпроты', stats.coinsMax ? outOf(stats.coins, stats.coinsMax) : String(stats.coins)],
            ['Ингредиенты', level.food.length ? outOf(food, 3) : '—'],
            ['Время', clock(stats.t)],
            ['Падений', String(stats.deaths)],
            ['Шпрот в кошельке', String(store.purse)],
          ]}
        />
        {level.food.length > 0 && (
          <Stack direction="row" spacing={14} sx={{ mt: 4 }}>
            {level.food.map((name, i) => (
              <Sprite key={name} image={FOOD_IMAGES[name]} sx={{ opacity: stats.food[i] ? 1 : 0.25 }} />
            ))}
          </Stack>
        )}
        <GameText variant="body2" sx={{ color: COLORS.sky, textAlign: 'center', my: 'auto', py: 3 }}>
          {CLEAR_COMMENTS[game.levelIndex % CLEAR_COMMENTS.length]}
        </GameText>
        <Stack sx={{ minHeight: u(9) }}>
          {ready && <Blink keys="▲ / ПРОБЕЛ — дальше" touch="Нажми на экран — дальше" color="primary.main" />}
        </Stack>
      </Panel>
    </Screen>
  );
}
