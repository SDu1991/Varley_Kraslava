import Typography, { type TypographyProps } from '@mui/material/Typography';
import { HEBREW } from '@/game/core/i18n';
import { displayText } from '@/game/core/text';
import { useTranslate } from '@/ui/gameStore';

type Props = Omit<TypographyProps, 'children'> & { children: string };

/** Надпись на экране игры: сама переводит себя и пишет идиш справа налево. */
export function GameText({ children, component = 'div', sx, ...rest }: Props & { component?: React.ElementType }) {
  const t = useTranslate();
  const text = displayText(t(children));
  return (
    <Typography
      component={component}
      dir={HEBREW.test(text) ? 'rtl' : 'ltr'}
      sx={[{ whiteSpace: 'pre-wrap' }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      {text}
    </Typography>
  );
}
