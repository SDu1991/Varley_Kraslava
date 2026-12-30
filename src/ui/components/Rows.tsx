import Stack from '@mui/material/Stack';
import { GameText } from '@/ui/components/GameText';

/** Итоги столбиком: слева название, справа число. */
export function Rows({ rows }: { rows: [label: string, value: string][] }) {
  return (
    <Stack spacing={2.5} sx={{ width: 1, px: 6 }}>
      {rows.map(([label, value]) => (
        <Stack key={label} direction="row" sx={{ justifyContent: 'space-between' }}>
          <GameText sx={{ color: 'text.secondary' }}>{label}</GameText>
          <GameText>{value}</GameText>
        </Stack>
      ))}
    </Stack>
  );
}
