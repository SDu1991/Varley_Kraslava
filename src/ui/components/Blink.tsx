import { keyframes } from '@mui/material/styles';
import { GameText } from '@/ui/components/GameText';
import { useTouch } from '@/ui/gameStore';

const blink = keyframes`0%, 49% { opacity: 1 } 50%, 100% { opacity: 0 }`;

/** Мигающая подсказка внизу экрана. Для телефона и клавиатуры слова разные. */
export function Blink({ keys, touch, color = 'text.primary' }: { keys: string; touch: string; color?: string }) {
  const isTouch = useTouch();
  return (
    <GameText variant="body2" sx={{ color, textAlign: 'center', animation: `${blink} 1s linear infinite` }}>
      {isTouch ? touch : keys}
    </GameText>
  );
}
