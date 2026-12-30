/* Сохранение в браузере. Ключ прежний, поэтому прогресс со старой страницы не теряется. */
const KEY = 'varleyPixel3';

export interface BestResult {
  coins: number;
  food: number;
  time: number;
}

export interface SaveData {
  /** сколько уровней открыто */
  unlocked: number;
  best: Record<number, BestResult | undefined>;
  /** шпроты в кошельке */
  purse: number;
  /** открытые концовки */
  ends: Record<number, 1>;
  /** альбом: таблички, существа, верные ответы, праздники */
  al: Record<string, 1>;
  seen: Record<string, 1>;
  qz: Record<string, 1>;
  fe: Record<number, 1>;
  /** лучшие звёзды за концерт */
  gig: number;
  /** дед получил челюсть, сом побеждён */
  ded: 0 | 1;
  som: 0 | 1;
  season?: number;
  lang?: string;
  muted: boolean;
}

const DEFAULTS: SaveData = {
  unlocked: 5,
  best: {},
  purse: 0,
  ends: {},
  al: {},
  seen: {},
  qz: {},
  fe: {},
  gig: 0,
  ded: 0,
  som: 0,
  muted: false,
};

function load(): SaveData {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    // structuredClone: пустые записи у каждой загрузки свои
    if (saved && typeof saved === 'object') return { ...structuredClone(DEFAULTS), ...saved };
  } catch {
    // хранилище закрыто или запись испорчена: начинаем с чистого листа
  }
  return structuredClone(DEFAULTS);
}

export const store = load();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // в приватном окне сохранять некуда
  }
}
