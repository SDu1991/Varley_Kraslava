import useMediaQuery from '@mui/material/useMediaQuery';

/** Экран стоит вертикально. */
export const usePortrait = () => useMediaQuery('(orientation: portrait)', { noSsr: true });
