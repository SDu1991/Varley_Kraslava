/* Создание существ: недостающие поля заполняются нулями, чтобы у каждого был полный набор. */
import type { Body, Boss, Entity, EntityKind, Player } from '@/game/types';

type Placed = { x: number; y: number; w: number; h: number };

const BODY: Omit<Body, keyof Placed> = { vx: 0, vy: 0, onG: false };

export function createEntity(init: Placed & { k: EntityKind } & Partial<Entity>): Entity {
  return {
    ...BODY,
    t: 0,
    hp: 0,
    en: 0,
    dir: 1,
    st: '',
    cd: 0,
    inv: 0,
    dead: 0,
    fly: 0,
    flee: 0,
    sq: 0,
    stun: 0,
    pop: 0,
    fall: 0,
    fl: 0,
    on: false,
    met: 0,
    ok: 0,
    has: 0,
    granny: 0,
    spiky: 0,
    gull: false,
    sw: 0,
    st2: 0,
    t2: 0,
    ox: 0,
    oy: 0,
    x0: 0,
    x1: 0,
    food: '',
    f: '',
    fi: 0,
    off: 0,
    re: 0,
    tp: 'cone',
    gy: 0,
    th: 0,
    steal: 0,
    ...init,
  };
}

export function createBoss(init: Placed & { k: 'V' | 'Y' | 'Z'; hp: number; name: string }): Boss {
  return {
    ...createEntity({ en: 1, dir: -1, st: 'intro', ...init }),
    max: init.hp,
    name: init.name,
    n: 0,
    last: '',
    dur: 0,
    lm: [],
    side: 1,
    tx: 0,
    ty: 0,
    op: 0,
    stn: 0,
    m: null,
  };
}

/** Обычный Варлей: без пива, 10×20 точек, три сердечка. */
export function createPlayer(x: number, y: number): Player {
  return {
    ...BODY,
    x,
    y,
    w: 10,
    h: 20,
    hp: 3,
    dir: 1,
    big: 0,
    super: 0,
    strT: 0,
    mgT: 0,
    growT: 0,
    megT: 0,
    fishT: 0,
    shield: 0,
    jaw: 0,
    drinkT: 0,
    burp: 0,
    climb: 0,
    crouch: 0,
    drop: 0,
    idle: 0,
    coy: 0,
    buf: 0,
    cd: 0,
    atk: 0,
    inv: 0,
    run: 0,
    dead: 0,
    slip: false,
    mov: null,
  };
}
