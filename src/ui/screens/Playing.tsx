import Stack from '@mui/material/Stack';
import { catfishActive } from '@/game/engine/catfishBoss';
import { activeFact } from '@/game/engine/facts';
import { game } from '@/game/engine/state';
import { COLORS, u } from '@/theme';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { Speech } from '@/ui/components/Speech';
import { useGame, useTranslate } from '@/ui/gameStore';
import { Hud } from '@/ui/screens/Hud';
import { Shop } from '@/ui/screens/Shop';

function DialogBox() {
  const lineIndex = useGame(() => game.dialog?.i ?? 0);
  const shown = useGame(() => Math.floor(game.dialog?.c ?? 0));
  // пока плещется сом, разговор уходит наверх, чтобы не закрывать воду
  const onTop = useGame(() => !!catfishActive());
  const line = game.dialog?.lines[lineIndex];
  return line ? <Speech line={line} shown={shown} top={onTop ? 22 : undefined} /> : null;
}

/** Табличка с фактом о Краславе. */
function FactBoard() {
  const t = useTranslate();
  const title = useGame(() => activeFact?.f.t ?? '');
  const opacity = useGame(() => Math.min(1, Math.ceil((activeFact?.t ?? 0) / 2) / 8));
  if (!activeFact) return null;
  return (
    <Panel
      sx={{
        position: 'absolute',
        left: u(19),
        bottom: u(3),
        width: u(282),
        p: 4,
        textAlign: 'center',
        backgroundColor: `${COLORS.board}f0`,
        pointerEvents: 'none',
        opacity,
      }}
    >
      <Stack spacing={2}>
        <GameText sx={{ color: 'primary.main' }}>{title}</GameText>
        <GameText variant="body2" sx={{ textWrap: 'balance' }}>
          {activeFact.f.l.map(t).join(' ')}
        </GameText>
      </Stack>
    </Panel>
  );
}

/** Экран уровня. */
export function Playing() {
  const talking = useGame(() => !!game.dialog);
  const shopping = useGame(() => !!game.shop);
  return (
    <>
      <Hud />
      {talking && <DialogBox />}
      {shopping && <Shop />}
      {!talking && !shopping && <FactBoard />}
    </>
  );
}
