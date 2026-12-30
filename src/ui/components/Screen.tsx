import Box, { type BoxProps } from '@mui/material/Box';

/** Слой поверх игры на весь экран: содержимое стоит столбиком по центру. */
export function Screen({ sx, ...rest }: BoxProps) {
  return (
    <Box
      sx={[
        {
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    />
  );
}
