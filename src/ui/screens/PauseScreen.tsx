import { GameText } from '@/ui/components/GameText';
import { Screen } from '@/ui/components/Screen';
import { useTouch } from '@/ui/gameStore';
import { textOutline, u } from '@/theme';

export function PauseScreen({ canRestart }: { canRestart: boolean }) {
  const touch = useTouch();
  return (
    <Screen sx={{ backgroundColor: '#00000099', gap: u(6), textShadow: textOutline }}>
      <GameText variant="h2" sx={{ color: 'primary.main', mb: 2 }}>
        ПАУЗА
      </GameText>
      <GameText variant="body2">{touch ? 'Нажми на экран — продолжить' : 'P / кнопка «Пауза» — продолжить'}</GameText>
      {canRestart && (
        <GameText variant="body2">
          {touch ? 'Круглая стрелка — уровень сначала' : 'R / кнопка «Заново» — уровень сначала'}
        </GameText>
      )}
    </Screen>
  );
}
