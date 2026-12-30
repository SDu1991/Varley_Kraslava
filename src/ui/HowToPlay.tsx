import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { COLORS } from '@/theme';
import { RichText } from '@/ui/components/RichText';
import { useTouch, useTranslate } from '@/ui/gameStore';
import { CONTROLS, NEWS, STORY, TOUCH_CONTROLS } from '@/ui/texts';

const accent = { '& strong': { color: 'primary.main', fontWeight: 600 } };
const plain = { color: 'text.secondary', '& strong': { color: 'text.primary', fontWeight: 600 } };

/** Ход событий: что случается на каждом уровне. */
function Story() {
  const t = useTranslate();
  return (
    <>
      <Typography variant="h2" sx={{ color: 'primary.main', mt: 1.5, mb: 0.5 }}>
        {t('Ход событий')}
      </Typography>
      <Box
        component="ol"
        sx={{ m: 0, pl: 3, '& li::marker': { fontFamily: 'system-ui, sans-serif', fontSize: '0.8em' } }}
      >
        {STORY.map((chapter) => (
          <RichText key={chapter} component="li" variant="body2" sx={{ ...accent, mb: 0.6 }}>
            {chapter}
          </RichText>
        ))}
      </Box>
    </>
  );
}

/** Справка под игрой, на большом экране. */
export function Footer() {
  return (
    <Stack
      component="footer"
      spacing={1}
      sx={{ maxWidth: 1100, mx: 'auto', p: '10px 16px 26px', color: 'text.secondary' }}
    >
      <RichText variant="body2" sx={plain}>
        {NEWS}
      </RichText>
      <RichText variant="body2" sx={plain}>
        {CONTROLS}
      </RichText>
      <div>
        <Story />
      </div>
    </Stack>
  );
}

/** Та же справка в окне: кнопка со знаком вопроса. */
export function HelpDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslate();
  const touch = useTouch();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      disablePortal
      maxWidth="sm"
      scroll="paper"
      aria-labelledby="help-title"
      slotProps={{ paper: { sx: { m: 1.25, maxHeight: 'calc(100% - 20px)', border: `3px solid ${COLORS.paper}` } } }}
    >
      <DialogContent sx={{ p: 2, touchAction: 'pan-y' }}>
        <Typography id="help-title" variant="h2" sx={{ color: 'primary.main', mb: 0.75 }}>
          {t('Как играть')}
        </Typography>
        <Stack spacing={0.75}>
          {(touch ? TOUCH_CONTROLS : [CONTROLS]).map((rule) => (
            <RichText key={rule} sx={accent}>
              {rule}
            </RichText>
          ))}
        </Stack>
        <Story />
        <RichText sx={accent}>{NEWS}</RichText>
      </DialogContent>
      <DialogActions sx={{ p: 1.25 }}>
        <Button
          fullWidth
          autoFocus
          color="error"
          onClick={onClose}
          sx={{ minHeight: 48, fontSize: 20, '&, &:hover': { backgroundColor: COLORS.red } }}
        >
          {t('Понятно')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
