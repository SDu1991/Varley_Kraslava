import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { shopBuy, shopList, sprats } from '@/game/engine/shop';
import { game, level } from '@/game/engine/state';
import { PHARMACIST, SPRAT, ZINA } from '@/game/sprites/items';
import type { ShopItem } from '@/game/types';
import { u } from '@/theme';
import { GameText } from '@/ui/components/GameText';
import { Panel } from '@/ui/components/Panel';
import { Screen } from '@/ui/components/Screen';
import { Sprite } from '@/ui/components/Sprite';
import { useGame, useTouch } from '@/ui/gameStore';

/** Первое нажатие выбирает товар, второе покупает. */
function choose(i: number, buyNow = false) {
  const shop = game.shop;
  if (!shop) return;
  const again = shop.sel === i;
  shop.sel = i;
  if (again || buyNow) shopBuy();
}

function Price({ amount, color }: { amount: number; color: string }) {
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flex: 'none' }}>
      <Sprite image={SPRAT} />
      <GameText component="span" sx={{ color }}>
        {String(amount)}
      </GameText>
    </Stack>
  );
}

function Goods({ item, i }: { item: ShopItem; i: number }) {
  const selected = useGame(() => game.shop?.sel === i);
  const refused = useGame(() => !!item.no());
  const affordable = useGame(() => sprats() >= item.c);
  const nameColor = refused ? 'text.secondary' : selected ? 'primary.main' : 'text.primary';
  return (
    <ListItemButton
      component="button"
      selected={selected}
      onClick={() => choose(i)}
      sx={{ height: u(20), px: 4, gap: u(6), border: 0, font: 'inherit' }}
    >
      <Box sx={{ width: u(16), display: 'grid', placeItems: 'center' }}>
        <Sprite image={item.im} />
      </Box>
      <Box sx={{ flex: 1 }}>
        <GameText sx={{ color: nameColor }}>{item.n}</GameText>
        <GameText variant="body2" sx={{ color: 'text.secondary' }}>
          {item.d}
        </GameText>
      </Box>
      <Price amount={item.c} color={affordable ? 'primary.main' : 'error.main'} />
    </ListItemButton>
  );
}

/** Киоск Зины и аптека. */
export function Shop() {
  const touch = useTouch();
  const message = useGame(() => game.shop?.msg ?? '');
  const purse = useGame(sprats);
  const pharmacy = useGame(() => game.shop?.k === 'apt');
  const goods = shopList();
  const leaving = useGame(() => game.shop?.sel === goods.length);
  const pharmacyName = level.aptW ? 'APTIEKA во дворе' : 'APTIEKA с 1810 года';
  return (
    <Screen sx={{ backgroundColor: '#0b081699' }}>
      <Panel sx={{ width: u(272), p: 4 }}>
        <Stack direction="row" spacing={7} sx={{ px: 4, pt: 2, height: u(41) }}>
          <Box
            sx={{
              flex: 'none',
              width: u(30),
              height: u(36),
              overflow: 'hidden',
              backgroundColor: '#a8d0e8',
              border: `${u(2)} solid ${pharmacy ? '#2a8a48' : '#3a6aa0'}`,
            }}
          >
            <Sprite image={pharmacy ? PHARMACIST : ZINA} scale={1.75} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
              <GameText component="h2" sx={{ color: 'primary.main' }}>
                {pharmacy ? pharmacyName : 'КИОСК «У ЗИНЫ»'}
              </GameText>
              <Price amount={purse} color="primary.main" />
            </Stack>
            <GameText role="status" sx={{ mt: 3 }}>
              {message}
            </GameText>
          </Box>
        </Stack>
        <List disablePadding>
          {goods.map((item, i) => (
            <Goods key={item.n} item={item} i={i} />
          ))}
          <ListItemButton
            component="button"
            selected={leaving}
            onClick={() => choose(goods.length, true)}
            sx={{ height: u(14), pl: 26, border: 0, font: 'inherit' }}
          >
            <GameText sx={{ color: leaving ? 'primary.main' : 'text.primary' }}>Уйти</GameText>
          </ListItemButton>
        </List>
        <GameText variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', pt: 2 }}>
          {touch ? 'Нажми на товар ещё раз — купить' : '↑↓ — выбор   ПРОБЕЛ — купить'}
        </GameText>
      </Panel>
    </Screen>
  );
}
