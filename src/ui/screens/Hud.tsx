import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import { AMP_SHOP_TICKS } from '@/game/engine/amps';
import { catfishActive } from '@/game/engine/catfishBoss';
import { SEASONS, season } from '@/game/engine/season';
import { boss, game, level, player, stats } from '@/game/engine/state';
import { INDOOR } from '@/game/render/seasonal';
import { FOOD_IMAGES } from '@/game/sprites/food';
import { FISH_OIL, HEART, HEART_EMPTY, JAW, MEGAPHONE, SPRAT, STRING_ICON } from '@/game/sprites/items';
import type { Picture } from '@/game/types';
import { COLORS, pixelFrame, textOutline, u } from '@/theme';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { Sprite } from '@/ui/components/Sprite';
import { clock } from '@/ui/format';
import { useGame, useTranslate } from '@/ui/gameStore';

const LIVES = [0, 1, 2];

function Hearts() {
  const hp = useGame(() => player.hp);
  return (
    <Stack direction="row" spacing={2}>
      {LIVES.map((i) => (
        <Sprite key={i} image={i < hp ? HEART : HEART_EMPTY} />
      ))}
    </Stack>
  );
}

function Sprats() {
  const coins = useGame(() => stats.coins);
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', height: u(9) }}>
      <Sprite image={SPRAT} />
      <GameText sx={{ color: 'primary.main' }}>{`x${coins}`}</GameText>
    </Stack>
  );
}

/** Усиление с таймером: струна, мегафон или рыбий жир. */
function Boost({ image, color, ticks, active }: Boost) {
  const seconds = useGame(() => Math.ceil(ticks() / 60));
  const works = useGame(active);
  if (seconds <= 0) return null;
  const ending = seconds <= 5;
  return (
    <Stack direction="row" spacing={3} sx={{ alignItems: 'center', opacity: works ? 1 : 0.45 }}>
      <Box sx={{ width: u(16), display: 'grid', placeItems: 'center' }}>
        <Sprite image={image} />
      </Box>
      <LinearProgress
        variant="determinate"
        value={Math.min(100, (seconds * 6000) / AMP_SHOP_TICKS)}
        aria-hidden
        sx={{
          width: u(42),
          height: u(7),
          border: `${u(1)} solid ${COLORS.black}`,
          backgroundColor: COLORS.black,
          '& .MuiLinearProgress-bar': { backgroundColor: ending ? COLORS.red : color },
        }}
      />
      <GameText variant="body2" sx={{ color: ending ? 'error.main' : 'text.primary' }}>
        {String(seconds)}
      </GameText>
    </Stack>
  );
}
interface Boost {
  image: Picture;
  color: string;
  ticks: () => number;
  /** струна не работает в раже, мегафон — без ража */
  active: () => boolean;
}
const BOOSTS: Boost[] = [
  { image: STRING_ICON, color: '#7ad0ff', ticks: () => player.strT, active: () => !player.super },
  { image: MEGAPHONE, color: '#9ad040', ticks: () => player.mgT, active: () => !!player.super },
  { image: FISH_OIL, color: '#ffd24a', ticks: () => player.fishT, active: () => true },
];

function Food({ name, i }: { name: string; i: number }) {
  const found = useGame(() => !!stats.food[i]);
  return (
    <Box sx={{ width: u(17), height: u(15), display: 'grid', placeItems: 'center', backgroundColor: '#00000080' }}>
      <Sprite image={FOOD_IMAGES[name]} sx={{ opacity: found ? 1 : 0.25 }} />
    </Box>
  );
}

function BossBar() {
  const name = useGame(() => (boss && boss.st !== 'intro' ? boss.name : ''));
  const health = useGame(() => (boss ? (boss.hp / boss.max) * 100 : 0));
  const onTop = useGame(() => !!catfishActive());
  const talking = useGame(() => !!game.dialog);
  if (!name || (onTop && talking)) return null;
  return (
    <Stack
      spacing={2}
      sx={{
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        width: u(122),
        ...(onTop ? { top: u(20) } : { bottom: u(7) }),
      }}
    >
      <GameText variant="body2" sx={{ textAlign: 'center' }}>
        {name}
      </GameText>
      <LinearProgress
        variant="determinate"
        value={health}
        color="error"
        aria-label={name}
        sx={{ height: u(8), ...pixelFrame(), backgroundColor: '#3a1010' }}
      />
    </Stack>
  );
}

/** Название уровня, которое появляется в начале. */
function Banner() {
  const t = useTranslate();
  const opacity = useGame(() => (game.dialog || game.paused ? 0 : Math.min(1, Math.ceil(game.banner / 3) / 10)));
  if (opacity <= 0) return null;
  const weather = INDOOR.has(level.th) ? '' : ` · ${t(SEASONS[season].n)}`;
  return (
    <Panel
      sx={{
        position: 'absolute',
        left: u(69),
        top: u(57),
        width: u(182),
        minHeight: u(42),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-evenly',
        textAlign: 'center',
        textShadow: 'none',
        opacity,
      }}
    >
      <GameText variant="body2" sx={{ color: 'primary.main' }}>{`${level.sub}${weather}`}</GameText>
      <GameText component="h2">{level.name}</GameText>
    </Panel>
  );
}

/** Что игрок видит поверх уровня: сердечки, шпроты, время, собранная дичь. */
export function Hud() {
  const time = useGame(() => clock(stats.t));
  const hasJaw = useGame(() => !!player.jaw);
  useGame(() => game.levelIndex);
  return (
    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', textShadow: textOutline }}>
      <Stack direction="row" spacing={5} sx={{ position: 'absolute', left: u(6), top: u(6) }}>
        <Hearts />
        <Sprats />
        {hasJaw && <Sprite image={JAW} />}
      </Stack>
      <Stack spacing={3} sx={{ position: 'absolute', left: u(5), top: u(20) }}>
        {BOOSTS.map((boost) => (
          <Boost key={boost.color} {...boost} />
        ))}
      </Stack>
      <GameText sx={{ position: 'absolute', top: u(6), left: 0, right: 0, textAlign: 'center' }}>{time}</GameText>
      <Stack direction="row" spacing={1} sx={{ position: 'absolute', right: u(5), top: u(4) }}>
        {level.food.map((name, i) => (
          <Food key={name} name={name} i={i} />
        ))}
      </Stack>
      <BossBar />
      <Banner />
    </Box>
  );
}
