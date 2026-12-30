import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { gigGo, gigLeave } from '@/game/engine/gig';
import { GIG_TOTAL } from '@/game/engine/gigSong';
import { game } from '@/game/engine/state';
import { COLORS, u } from '@/theme';
import { Blink } from '@/ui/components/Blink';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { Rows } from '@/ui/components/Rows';
import { Screen } from '@/ui/components/Screen';
import { stars } from '@/ui/format';
import { useGame, useTouch, useTranslate } from '@/ui/gameStore';

const REVIEWS = [
  'Сосед: «Дрель звучала лучше.»',
  'Бабка: «Шумно, но душевно.»',
  'Рокер: «Варлей, это было мощно!»',
  'Петрович: «УР-Р-РА!» Зал просит ещё!',
];

function Intro() {
  const touch = useTouch();
  const selected = useGame(() => game.gig.sel);
  const rehearsal = game.gig.reh;
  return (
    <Panel sx={{ width: u(240), textAlign: 'center' }}>
      <GameText variant="h4" component="h2" sx={{ color: 'primary.main' }}>
        {rehearsal ? 'Репетиция' : 'Концерт в Духане'}
      </GameText>
      <GameText sx={{ my: 8, textWrap: 'balance' }}>
        Ноты падают на три струны. Нота дошла до черты — жми свою струну.
      </GameText>
      <GameText variant="body2" sx={{ color: COLORS.sky }}>
        {touch ? 'Нажимай на экран: слева, посередине, справа' : 'Клавиши ← ↑ →'}
      </GameText>
      <Stack direction="row" spacing={8} sx={{ justifyContent: 'center', mt: 9, mb: 1 }}>
        <Button
          aria-pressed={selected === 0}
          onClick={gigGo}
          sx={{ width: u(94), py: 3.5, '&, &:hover, &[aria-pressed=true]': { backgroundColor: COLORS.wine } }}
        >
          <GameText component="span">Играть!</GameText>
        </Button>
        <Button aria-pressed={selected === 1} onClick={gigLeave} sx={{ width: u(94), py: 3.5 }}>
          <GameText component="span">{rehearsal ? 'В меню' : 'Пропустить'}</GameText>
        </Button>
      </Stack>
    </Panel>
  );
}

function Results() {
  const t = useTranslate();
  const ready = useGame(() => game.tick > 40);
  const { reh: rehearsal, hits, best, crowd, stars: got = 0 } = game.gig;
  const rows: [string, string][] = [
    ['Попал в ноты', `${hits} ${t('из')} ${GIG_TOTAL}`],
    ['Лучшая серия', String(best)],
  ];
  if (!rehearsal) rows.push(['Гостей в зале', String(crowd)]);
  return (
    <Panel sx={{ width: u(240), minHeight: u(134), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <GameText variant="h4" component="h2" sx={{ color: 'primary.main' }}>
        {rehearsal ? 'Репетиция окончена!' : 'Концерт окончен!'}
      </GameText>
      <GameText variant="h3" sx={{ color: 'primary.main', my: 5 }}>
        {stars(got)}
      </GameText>
      <Rows rows={rows} />
      <GameText variant="body2" sx={{ color: COLORS.sky, textAlign: 'center', my: 'auto', py: 4 }}>
        {REVIEWS[got]}
      </GameText>
      <Stack sx={{ minHeight: u(9) }}>
        {ready && <Blink keys="▲ / ПРОБЕЛ — дальше" touch="Нажми на экран — дальше" color="primary.main" />}
      </Stack>
    </Panel>
  );
}

/** Окна концерта. Сами ноты и сцену рисует render/gig.ts. */
export function Concert() {
  const stage = useGame(() => game.gig.st);
  if (stage === 'play') return null;
  return <Screen sx={{ backgroundColor: '#0b081699' }}>{stage === 'intro' ? <Intro /> : <Results />}</Screen>;
}
