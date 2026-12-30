import Paper, { type PaperProps } from '@mui/material/Paper';
import { pixelFrame } from '@/theme';

/** Панель в рамке: на таких написано всё, что игра говорит игроку. */
export function Panel({ sx, ...rest }: PaperProps) {
  return <Paper sx={[{ ...pixelFrame(), p: 6 }, ...(Array.isArray(sx) ? sx : [sx])]} {...rest} />;
}
