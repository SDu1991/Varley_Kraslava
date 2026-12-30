import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { quizPick } from '@/game/engine/quiz';
import { QUESTIONS } from '@/game/engine/quizData';
import { game } from '@/game/engine/state';
import { COLORS, u } from '@/theme';
import { Blink } from '@/ui/components/Blink';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { Screen } from '@/ui/components/Screen';
import { useGame, useTranslate } from '@/ui/gameStore';

const RIGHT = 1;

/** Вопрос по табличке после уровня. */
export function Quiz() {
  const t = useTranslate();
  const selected = useGame(() => game.quiz.sel);
  const done = useGame(() => !!game.quiz.done);
  const { id, o: order, ok } = game.quiz;
  const [question, ...answers] = QUESTIONS[id];
  const look = (answer: number, i: number) => {
    if (!done) return {};
    if (answer === RIGHT) return { backgroundColor: COLORS.leaf, borderColor: COLORS.gold };
    return i === selected ? { backgroundColor: COLORS.wine } : {};
  };
  return (
    <Screen sx={{ backgroundColor: '#17112aee' }}>
      <Panel sx={{ width: u(260), minHeight: u(146), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <GameText variant="body2" sx={{ color: 'text.secondary' }}>
          Вопрос по табличке
        </GameText>
        <GameText
          component="h2"
          sx={{ color: 'primary.main', textAlign: 'center', textWrap: 'balance', my: 'auto', py: 4 }}
        >
          {question}
        </GameText>
        <Stack spacing={6}>
          {order.map((answer, i) => (
            <Button
              key={answer}
              aria-pressed={!done && i === selected}
              onClick={() => quizPick(i)}
              sx={{ width: u(216), py: 2.5, ...look(answer, i), '&:hover': look(answer, i) }}
            >
              <GameText component="span">{t(answers[answer - 1])}</GameText>
            </Button>
          ))}
        </Stack>
        <Stack spacing={2} sx={{ mt: 'auto', pt: 5, minHeight: u(20), justifyContent: 'center' }}>
          {done ? (
            <>
              <GameText
                variant="body2"
                role="status"
                sx={{ color: ok ? 'success.light' : COLORS.orange, textAlign: 'center' }}
              >
                {ok ? 'Верно! +5 шпрот' : 'Не угадал. Верный ответ отмечен.'}
              </GameText>
              <Blink keys="▲ / ПРОБЕЛ — дальше" touch="Нажми на экран — дальше" color="primary.main" />
            </>
          ) : (
            <Blink keys="↑↓ — выбор   ПРОБЕЛ — ответить" touch="Нажми на ответ" />
          )}
        </Stack>
      </Panel>
    </Screen>
  );
}
