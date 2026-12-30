import Typography, { type TypographyProps } from '@mui/material/Typography';
import { useTranslate } from '@/ui/gameStore';

/** Абзац, в котором часть слов выделена: «<b>Прыжок</b> — держи дольше». */
export function RichText({ children, ...rest }: Omit<TypographyProps, 'children'> & { children: string }) {
  const t = useTranslate();
  const parts = t(children).split(/<b>(.*?)<\/b>/);
  return <Typography {...rest}>{parts.map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</Typography>;
}
