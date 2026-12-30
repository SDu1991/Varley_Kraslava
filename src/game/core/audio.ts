/* Звук целиком синтезируется в браузере, ни одного звукового файла в игре нет. */
import { random } from '@/game/core/math';
import { save, store } from '@/game/core/save';
import { SONGS, noteFrequency, type SongName } from '@/game/core/songs';
import { buzz } from '@/game/engine/input';

export let audioCtx: AudioContext | null = null;
export let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
export let muted = store.muted;

const MUSIC_VOLUME = 0.16;
const SFX_VOLUME = 0.35;

/** Браузер разрешает звук только после первого нажатия, поэтому зовём это из каждого. */
export function audioInit() {
  if (audioCtx) return;
  try {
    const ac = new AudioContext();
    musicGain = ac.createGain();
    sfxGain = ac.createGain();
    musicGain.connect(ac.destination);
    sfxGain.connect(ac.destination);
    noiseBuffer = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    audioCtx = ac;
    applyVolume();
    playMusic(currentSong);
  } catch {
    audioCtx = null; // звука нет, но играть можно
  }
}
function applyVolume() {
  if (musicGain) musicGain.gain.value = muted ? 0 : MUSIC_VOLUME;
  if (sfxGain) sfxGain.gain.value = muted ? 0 : SFX_VOLUME;
}
export function toggleMute() {
  muted = !muted;
  store.muted = muted;
  save();
  applyVolume();
}
/** Свернули игру — тишина, вернулись — звук. */
export function suspendAudio() {
  if (audioCtx?.state === 'running') audioCtx.suspend().catch(() => {});
}
export function resumeAudio() {
  audioCtx?.resume().catch(() => {});
}

export function tone(
  f: number,
  d: number,
  type: OscillatorType = 'square',
  v = 0.3,
  slide = 0,
  t0 = 0,
  dest: AudioNode | null = sfxGain,
) {
  if (!audioCtx || !dest) return;
  const t = audioCtx.currentTime + t0,
    o = audioCtx.createOscillator(),
    g = audioCtx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + d + 0.02);
}
export function noise(d: number, v = 0.3, f = 3000, t0 = 0, dest: AudioNode | null = sfxGain) {
  if (!audioCtx || !noiseBuffer || !dest) return;
  const t = audioCtx.currentTime + t0,
    s = audioCtx.createBufferSource(),
    fl = audioCtx.createBiquadFilter(),
    g = audioCtx.createGain();
  s.buffer = noiseBuffer;
  fl.type = 'bandpass';
  fl.frequency.value = f;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(fl);
  fl.connect(g);
  g.connect(dest);
  s.start(t);
  s.stop(t + d + 0.02);
}

/** Звуки. На телефоне самые громкие ещё и вибрируют. */
export const SFX = {
  jump: () => tone(260, 0.16, 'square', 0.18, 2.2),
  coin: () => {
    tone(988, 0.06, 'square', 0.15);
    tone(1319, 0.12, 'square', 0.15, 0, 0.06);
  },
  stomp: () => {
    buzz(14);
    tone(180, 0.12, 'square', 0.25, 0.4);
    noise(0.08, 0.2, 800);
  },
  hurt: () => {
    buzz(70);
    tone(400, 0.3, 'sawtooth', 0.25, 0.25);
    noise(0.2, 0.2, 600);
  },
  chord: () => {
    [196, 247, 294].forEach((f, i) => tone(f, 0.28, 'sawtooth', 0.12, 1.01, i * 0.012));
    noise(0.05, 0.12, 2000);
  },
  item: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.1, 'square', 0.16, 0, i * 0.07)),
  spring: () => tone(200, 0.3, 'triangle', 0.3, 4),
  bump: () => tone(140, 0.08, 'square', 0.2, 0.7),
  meow: () => {
    tone(700, 0.25, 'triangle', 0.25, 1.4);
    tone(980, 0.2, 'triangle', 0.2, 0.6, 0.18);
  },
  bark: () => {
    tone(320, 0.08, 'sawtooth', 0.25, 0.5);
    tone(300, 0.1, 'sawtooth', 0.25, 0.5, 0.13);
  },
  splash: () => noise(0.4, 0.35, 900),
  throw: () => tone(500, 0.12, 'triangle', 0.15, 0.6),
  door: () => [392, 494, 587, 784].forEach((f, i) => tone(f, 0.16, 'square', 0.16, 0, i * 0.1)),
  boss: () => {
    buzz(60);
    tone(90, 0.3, 'square', 0.3, 0.5);
    noise(0.2, 0.3, 400);
  },
  drill: () => noise(0.5, 0.18, 4500),
  talk: () => tone(random(300, 420), 0.03, 'square', 0.05),
  gull: () => {
    tone(1300, 0.12, 'triangle', 0.2, 0.7);
    tone(1250, 0.14, 'triangle', 0.2, 0.7, 0.15);
  },
  grow: () => {
    buzz(40);
    [262, 330, 392, 523, 392, 523, 659].forEach((f, i) => tone(f, 0.09, 'square', 0.16, 0, i * 0.06));
  },
  shrink: () => [523, 392, 330, 262].forEach((f, i) => tone(f, 0.09, 'square', 0.16, 0, i * 0.07)),
  burp: () => {
    buzz(90);
    tone(110, 0.35, 'sawtooth', 0.3, 0.6);
    noise(0.25, 0.15, 300);
  },
  crash: () => {
    buzz(45);
    noise(0.3, 0.4, 700);
    tone(90, 0.2, 'square', 0.25, 0.5);
  },
  frog: () => {
    tone(300, 0.08, 'square', 0.15, 0.6);
    tone(280, 0.1, 'square', 0.15, 0.6, 0.12);
  },
};

export let currentSong: SongName | null = 'title';
let songStep = 0;
let songNext = 0;
let musicTimer = 0;
/** null — тишина. */
export function playMusic(name: SongName | null) {
  currentSong = name;
  songStep = 0;
  if (!audioCtx) return;
  songNext = audioCtx.currentTime + 0.08;
  if (!musicTimer) musicTimer = window.setInterval(musicTick, 25);
}
function musicTick() {
  if (!audioCtx || !currentSong) return;
  const s = SONGS[currentSong],
    dt = 60 / s.bpm / 2;
  while (songNext < audioCtx.currentTime + 0.12) {
    const i = songStep % s.lead.length,
      t0 = songNext - audioCtx.currentTime,
      l = s.lead[i],
      b = s.bass[i],
      d = s.drums[i % s.drums.length];
    if (l !== '.') tone(noteFrequency(l), dt * 0.9, 'square', 0.22, 0, t0, musicGain);
    if (b !== '.') tone(noteFrequency(b), dt * 0.95, 'triangle', 0.5, 0, t0, musicGain);
    if (d === 'K') tone(120, 0.1, 'sine', 0.7, 0.3, t0, musicGain);
    else if (d === 'S') noise(0.1, 0.4, 1800, t0, musicGain);
    else if (d === 'H') noise(0.03, 0.15, 8000, t0, musicGain);
    songNext += dt;
    songStep++;
  }
}
