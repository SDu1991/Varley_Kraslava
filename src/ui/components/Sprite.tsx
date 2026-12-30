import { useLayoutEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import { context } from '@/game/core/pixels';
import type { Picture } from '@/game/types';
import { u } from '@/theme';

interface Props {
  image: Picture;
  /** во сколько раз крупнее, чем в игре */
  scale?: number;
  sx?: SxProps<Theme>;
}

/** Пиксельная картинка из игры внутри интерфейса. */
export function Sprite({ image, scale = 1, sx }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const g = context(ref.current);
    g.clearRect(0, 0, image.width, image.height);
    g.drawImage(image, 0, 0);
  }, [image]);
  return (
    <Box
      component="canvas"
      ref={ref}
      width={image.width}
      height={image.height}
      aria-hidden
      sx={[
        {
          display: 'block',
          flex: 'none',
          width: u(image.width * scale),
          height: u(image.height * scale),
          imageRendering: 'pixelated',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}
