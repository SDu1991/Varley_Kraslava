/* Общие типы игры. Координаты — в пикселях экрана 320×180, если не сказано «в клетках» (клетка 16×16). */

import type { SongName } from '@/game/core/songs';

/** Флаг. Игра исторически хранит их как 0 и 1, поэтому число тоже годится. */
export type Flag = boolean | number;

/** Спрайт, нарисованный кодом. `f` — его зеркальная копия, если она нужна. */
export interface Sprite extends HTMLCanvasElement {
  f?: Sprite;
}
export type Picture = Sprite | HTMLImageElement;
/** Кисть спрайта: прямоугольник x, y, ширина, высота, цвет. */
export type Brush = (x: number, y: number, w: number, h: number, color: string) => void;
export type Painter = (p: Brush, g: CanvasRenderingContext2D) => void;
export type Rgb = [number, number, number];

export type SeasonIndex = 0 | 1 | 2 | 3;
export type Mode = 'lang' | 'season' | 'title' | 'album' | 'play' | 'clear' | 'quiz' | 'gig' | 'end';
export type Theme = 'augu' | 'park' | 'garden' | 'street' | 'town' | 'river' | 'yard' | 'stair' | 'hall' | 'boss';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** То, что сталкивается с клетками уровня. */
export interface Body extends Box {
  vx: number;
  vy: number;
  /** стоит на земле */
  onG: boolean;
  /** упёрся в стену */
  hx?: boolean;
  /** клетка под ногами */
  under?: string | null;
  ux?: number;
  uy?: number;
  climb?: Flag;
  drop?: number;
}

/** Плот или дощечка, которая ездит туда-сюда. */
export interface Mover {
  x: number;
  y: number;
  w: number;
  ox: number;
  oy: number;
  ax: 'x' | 'y';
  dist: number;
  spd: number;
  t: number;
  dx: number;
  dy: number;
  px?: number;
  py?: number;
  /** тонет: счётчик кадров */
  sk?: number;
  /** дрожит */
  sh?: number;
  /** на сколько погрузился */
  dp?: number;
}

export interface Player extends Body {
  hp: number;
  dir: number;
  /** пиво: вырос */
  big: Flag;
  /** второе пиво: раж */
  super: Flag;
  /** струна и мегафон: сколько кадров осталось */
  strT: number;
  mgT: number;
  growT: number;
  megT: number;
  /** рыбий жир */
  fishT: number;
  /** витаминка */
  shield: Flag;
  /** нашёл челюсть деда */
  jaw: Flag;
  drinkT: number;
  burp: number;
  climb: Flag;
  crouch: Flag;
  drop: number;
  idle: number;
  /** запас на прыжок после края и до приземления */
  coy: number;
  buf: number;
  /** перезарядка и поза удара */
  cd: number;
  atk: number;
  /** неуязвимость после удара */
  inv: number;
  run: number;
  dead: number;
  slip: boolean;
  mov: Mover | null;
}

/**
 * Вид существа или предмета:
 * C шпрота, F ингредиент, H кефир, P пиво, A струна или мегафон, K кот, E дверь, J челюсть, D дед,
 * r таракан или ёж, q белка, d Бармалей, p чайка, g бабка, U утка, O препятствие, frog лягушка,
 * V граф, Y сом, Z сосед.
 */
export type EntityKind =
  | 'C'
  | 'F'
  | 'H'
  | 'P'
  | 'A'
  | 'K'
  | 'E'
  | 'J'
  | 'D'
  | 'r'
  | 'q'
  | 'd'
  | 'p'
  | 'g'
  | 'U'
  | 'O'
  | 'frog'
  | 'V'
  | 'Y'
  | 'Z';

export interface Entity extends Body {
  k: EntityKind;
  /** возраст в кадрах */
  t: number;
  hp: number;
  /** враг: его можно ударить */
  en: Flag;
  dir: number;
  /** состояние: walk, charge, stun… */
  st: string;
  cd: number;
  inv: number;
  dead: Flag;
  fly: Flag;
  flee: Flag;
  /** расплющен: сколько кадров лежать */
  sq: number;
  stun: number;
  /** выскочил из банки, потом падает, потом плавает */
  pop: Flag;
  fall: Flag;
  fl: Flag;
  on: boolean;
  met: Flag;
  ok: Flag;
  has: Flag;
  granny: Flag;
  spiky: Flag;
  gull: boolean;
  /** чайка: 1 пикирует, 2 улетает */
  sw: number;
  st2: number;
  t2: number;
  ox: number;
  oy: number;
  /** утка: где ей можно бегать */
  x0: number;
  x1: number;
  food: string;
  /** ингредиент: что это и какой по счёту */
  f: string;
  fi: number;
  /** струна: сколько ждать до появления, появляется ли снова */
  off: number;
  re: Flag;
  /** препятствие на дороге Петровича */
  tp: ObstacleKind;
  gy: number;
  /** поза броска */
  th: number;
  /** чайка несёт шпроту */
  steal: Flag;
}

export type ObstacleKind = 'cone' | 'bin' | 'crate' | 'wash';

export interface Boss extends Entity {
  max: number;
  name: string;
  n: number;
  last: string;
  dur: number;
  /** прозрачность графа */
  a?: number;
  /** люстры, которые роняет граф */
  lm: Lamp[];
  /** с какой стороны граф проходит сквозь стену */
  side: number;
  tx: number;
  ty: number;
  /** сом: раскрыл рот, оглушён в прыжке, какой плот топит */
  op: number;
  stn: Flag;
  m: Mover | null;
}

export interface Lamp {
  x: number;
  /** сколько кадров до падения */
  w: number;
}

export interface Shot extends Box {
  vx: number;
  vy: number;
  t: number;
  k: string;
  g?: number;
  /** выстрел Варлея */
  pl?: Flag;
  /** с новой струной: пробивает дальше */
  pro?: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  col?: string;
  g?: number;
  s?: number;
  img?: Picture;
}

/** Слова, которые всплывают над головой. */
export interface Popup {
  x: number;
  y: number;
  s: string;
  col: string;
  t: number;
  stay?: Flag;
}

export interface BurpWave {
  x: number;
  y: number;
  r: number;
  R: number;
}

export type Line = [who: string, text: string];

export interface Dialog {
  lines: Line[];
  /** какая реплика и сколько букв уже напечатано */
  i: number;
  c: number;
  done?: () => void;
}

/** Табличка с фактом. */
export interface Fact {
  x: number;
  t: string;
  l: string[];
  /** что думает Варлей */
  q?: string[];
  d?: number;
  r?: number;
  when?: () => unknown;
  done?: Flag;
}

export interface Deco {
  k: string;
  x: number;
  y: number;
  t?: string[];
}

export type EntityOptions = Partial<{ f: number; re: Flag; roach: Flag; x0: number; x1: number; tp: ObstacleKind }>;
export type EntitySeed = { k: EntityKind; x: number; y: number } & EntityOptions;

export interface Fountain {
  /** сколько вёсел уже зажглось */
  n: number;
  fly?: { t: number; x0: number; y0: number; x1: number; y1: number } | null;
  /** брызги, вспышка весла и праздник: кадров осталось */
  surge: number;
  lit: number;
  boom: number;
}

export interface Level {
  /** ширина в клетках и сами клетки: 12 строк символов */
  w: number;
  th: Theme;
  g: string[][];
  name: string;
  sub: string;
  door?: string;
  food: string[];
  ents: EntitySeed[];
  jars: Record<string, string>;
  deco: Deco[];
  movers: Mover[];
  start: [number, number];
  facts?: Fact[];
  mus?: SongName;
  /** true — финальный бой с соседом, 'count' — граф */
  boss?: Flag | string;
  /** Варлей едет на холодильнике */
  ride?: Flag;
  keep?: CarryOver | null;
  /** плёс, где живёт сом */
  arena: number | undefined;
  arDone?: Flag;
  met?: Flag;
  /** киоск: где стоит продавщица */
  shopX?: number;
  shopHi?: Flag;
  springX?: number;
  springY: number;
  fount?: Fountain;
  apt?: Flag;
  aptW?: number;
  fest?: Flag;
  fence?: Flag;
  nopal?: Flag;
  /** ямы на дороге: от, до, ряд земли */
  pits?: [from: number, to: number, row: number][];
  /** ямы в разрезе: начало и ширина в клетках */
  pitl?: [x: number, w: number][];

  /* строители: ими собраны все уровни */
  ground(x0: number, x1: number, top?: number, ch?: string): void;
  water(x0: number, x1: number): void;
  t(x: number, y: number, ch: string): void;
  plat(x: number, y: number, n: number): void;
  jar(x: number, y: number, c?: string): void;
  tun(x0: number, x1: number, ch: string): void;
  lad(x: number, y0: number, y1: number): void;
  e(k: EntityKind, x: number, y: number, o?: EntityOptions): void;
  coins(x: number, y: number, n: number, dx?: number): void;
  d(k: string, x: number, y: number): void;
  spring(x: number): void;
  sign(x: number, y: number, t: string[], wide?: Flag): void;
  mover(x: number, y: number, w: number, ax: 'x' | 'y', dist: number, spd?: number): void;
}

/** С чем Варлей переходит на следующий уровень. */
export interface CarryOver {
  big?: Flag;
  super?: Flag;
  strT?: number;
  mgT?: number;
}

export interface Stats {
  coins: number;
  coinsMax: number;
  food: number[];
  deaths: number;
  t: number;
  spent?: number;
}

export interface ShopItem {
  n: string;
  d: string;
  /** цена в шпротах */
  c: number;
  im: Picture;
  /** почему нельзя купить, или false */
  no: () => string | false;
  buy: () => string;
}

export interface GigNote {
  /** шаг песни, нота, струна */
  i: number;
  n: string;
  l: number;
  /** true — играет игрок, false — гитара сама */
  h: boolean;
}

export interface Gig {
  /** репетиция */
  reh: Flag;
  st: 'intro' | 'play' | 'end';
  sel: number;
  t: number;
  n: number;
  hits: number;
  str: number;
  best: number;
  stars?: number;
  /** настроение зала, 0–100 */
  ex: number;
  /** надпись, сколько кадров показывать, цвет */
  fb: { text: string; t: number; col: string };
  /** подсветка струн */
  fl: number[];
  pop: { x: number; y: number; vx: number; vy: number; t: number; c: string }[];
  /** s: 0 летит, 1 сыграна, 2 пропущена */
  N: (GigNote & { s: number })[];
  crowd: number;
  /** когда песня началась по часам звука */
  a0: number | null;
}

export interface GameState {
  mode: Mode;
  levelIndex: number;
  menuIndex: number;
  /** кадры с начала экрана */
  tick: number;
  dialog: Dialog | null;
  banner: number;
  paused: boolean;
  shop: { k?: 'apt'; sel: number; msg: string } | null;
  quiz: { id: string; o: number[]; sel: number; done: Flag; ok?: Flag };
  al: { tab: number; sel: number };
  gig: Gig;
  end: { k: number; tot: number; i: number; c: number; w: number; card: Flag; food: string[] };
}
