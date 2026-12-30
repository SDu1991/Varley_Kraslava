/* Состояние игры: одно на всю страницу. React читает его через ui/store.ts и сам ничего здесь не меняет. */
import { isFirstLaunch } from '@/game/core/i18n';
import type {
  Boss,
  BurpWave,
  CarryOver,
  Entity,
  GameState,
  Level,
  Mover,
  Particle,
  Player,
  Popup,
  Shot,
  Stats,
} from '@/game/types';

export const game: GameState = {
  mode: isFirstLaunch ? 'lang' : 'season',
  levelIndex: 0,
  menuIndex: 0,
  tick: 0,
  dialog: null,
  banner: 0,
  paused: false,
  shop: null,
  quiz: { id: '', o: [1, 2, 3], sel: 0, done: 0 },
  al: { tab: 0, sel: 0 },
  gig: {
    reh: 0,
    st: 'intro',
    sel: 0,
    t: 0,
    n: 0,
    hits: 0,
    str: 0,
    best: 0,
    stars: 0,
    ex: 45,
    fb: { text: '', t: 0, col: '' },
    fl: [0, 0, 0],
    pop: [],
    N: [],
    crowd: 0,
    a0: null,
  },
  end: { k: 0, tot: 0, i: 0, c: 0, w: 0, card: 0, food: [] },
};
export const camera = { x: 0, y: 0 };

/* Всё ниже создаёт startLevel. Менять из других файлов можно только через set…, читать — напрямую. */
export let level: Level;
/** Клетки текущего уровня: кирпичи ломаются, банки пустеют. */
export let grid: string[][];
export let player: Player;
export let entities: Entity[] = [];
export let particles: Particle[] = [];
export let shots: Shot[] = [];
export let popups: Popup[] = [];
export let movers: Mover[] = [];
export let checkpoint: { x: number; y: number };
export let stats: Stats;
export let boss: Boss | null = null;
/** С чем Варлей вошёл на следующий уровень. */
export let carryOver: CarryOver | null | undefined = null;
/** С чем начали уровень: для кнопки «Заново». */
export let levelStart: { carry?: CarryOver | null; purse: number } | null = null;
export let burpWaves: BurpWave[] = [];
/** Тряска экрана, кадров. */
export let shake: number = 0;

export function setLevel(value: Level) {
  level = value;
}
export function setGrid(value: string[][]) {
  grid = value;
}
export function setPlayer(value: Player) {
  player = value;
}
export function setEntities(value: Entity[]) {
  entities = value;
}
export function setParticles(value: Particle[]) {
  particles = value;
}
export function setShots(value: Shot[]) {
  shots = value;
}
export function setPopups(value: Popup[]) {
  popups = value;
}
export function setMovers(value: Mover[]) {
  movers = value;
}
export function setCheckpoint(value: { x: number; y: number }) {
  checkpoint = value;
}
export function setStats(value: Stats) {
  stats = value;
}
export function setBoss(value: typeof boss) {
  boss = value;
}
export function setCarryOver(value: typeof carryOver) {
  carryOver = value;
}
export function setLevelStart(value: typeof levelStart) {
  levelStart = value;
}
export function setBurpWaves(value: BurpWave[]) {
  burpWaves = value;
}
export function setShake(value: number) {
  shake = value;
}
