/* Музыка — чиптюн из трёх дорожек. Точка — пауза. Барабаны: K бочка, S малый, H тарелка. */
const TRACKS = {
  hall: {
    bpm: 168,
    lead: 'D5 . F5 A5 . F5 C#5 . E5 A5 . E5 D5 . F5 Bb5 . A5 G5 F5 E5 D5 . .',
    bass: 'D3 . A3 . A3 . A2 . E3 . E3 . Bb2 . F3 . F3 . A2 . E3 D3 . .',
    dr: 'K . H . H .',
  },
  ride: {
    bpm: 176,
    lead: 'C5 E5 G5 E5 C5 E5 G5 . D5 F5 A5 F5 D5 F5 A5 . E5 G5 B5 G5 E5 D5 C5 . A5 G5 F5 E5 D5 . C5 .',
    bass: 'C3 G3 C3 G3 C3 G3 C3 G3 D3 A3 D3 A3 D3 A3 D3 A3 E3 B3 E3 B3 A2 E3 A2 E3 F3 C3 F3 C3 G2 G3 C3 .',
    dr: 'K H S H K K S H',
  },
  augu: {
    bpm: 116,
    lead: 'E4 G4 A4 . A4 . G4 E4 D4 . E4 . . . . . E4 G4 A4 . C5 . B4 A4 G4 . A4 . . . . .',
    bass: 'A2 . E3 . A2 . E3 . G2 . D3 . G2 . D3 . F2 . C3 . F2 . C3 . E2 . B2 . E2 . E2 .',
    dr: 'K . H . S . H .',
  },
  park: {
    bpm: 132,
    lead: 'G4 . B4 D5 . B4 C5 . A4 . F#4 A4 D5 . . . G4 . B4 D5 . G5 F#5 . E5 . D5 C5 B4 A4 G4 .',
    bass: 'G2 D3 B2 D3 G2 D3 A2 D3 D2 A2 F#2 A2 D2 A2 D3 A2 G2 D3 B2 D3 E2 B2 E3 B2 C3 G3 D3 A3 G2 D3 G2 .',
    dr: 'K H S H K H S H',
  },
  street: {
    bpm: 138,
    lead: 'D5 . F#5 A5 . F#5 D5 . E5 . G5 B5 . G5 E5 . F#5 . A5 D6 . A5 F#5 . E5 F#5 E5 C#5 D5 . . .',
    bass: 'D3 A3 D3 A3 D3 A3 D3 A3 E3 B3 E3 B3 A2 E3 A2 E3 D3 A3 D3 A3 B2 F#3 B2 F#3 G2 D3 A2 E3 D3 A3 D3 .',
    dr: 'K H S H K H S H',
  },
  yard: {
    bpm: 150,
    lead: 'A4 . C5 A4 D5 . C5 A4 E5 . D5 C5 A4 . G4 . A4 . C5 A4 D5 . E5 . G5 E5 D5 C5 A4 . . .',
    bass: 'A2 A2 A3 A2 A2 A2 A3 A2 F2 F2 F3 F2 G2 G2 G3 G2 A2 A2 A3 A2 A2 A2 A3 A2 F2 F3 G2 G3 A2 A3 A2 .',
    dr: 'K H S H K K S H',
  },
  stair: {
    bpm: 128,
    lead: 'D5 . A4 . F4 . A4 . E5 . A4 . G4 F4 E4 . D5 . A4 . F4 . D5 . C5 A4 Bb4 G4 A4 . . .',
    bass: 'D3 . D3 . D3 . D3 . C3 . C3 . A2 . A2 . Bb2 . Bb2 . G2 . G2 . A2 . A2 . A2 . C3 .',
    dr: 'K . S H K H S .',
  },
  river: {
    bpm: 140,
    lead: 'G4 B4 D5 . B4 D5 G5 . E5 . D5 B4 A4 . . . C5 E5 G5 . E5 . D5 . B4 A4 G4 A4 B4 . G4 .',
    bass: 'G2 . D3 . G2 . D3 . C3 . G3 . C3 . G3 . A2 . E3 . D3 . F#3 . G2 . D3 . G2 G2 . .',
    dr: 'K H H S K H S H',
  },
  boss: {
    bpm: 172,
    lead: 'E5 E5 D5 E5 G5 E5 D5 B4 E5 E5 D5 E5 A5 G5 F#5 D5 E5 . B4 . C5 . D5 . E5 F#5 G5 F#5 E5 D5 B4 .',
    bass: 'E2 E3 E2 E3 E2 E3 E2 E3 C2 C3 C2 C3 D2 D3 D2 D3 E2 E3 E2 E3 C2 C3 D2 D3 E2 E3 E2 E3 B1 B2 B1 B2',
    dr: 'K S K S K S K S',
  },
  title: {
    bpm: 120,
    lead: 'E4 G4 A4 . A4 . G4 E4 D4 . E4 . . . . . E4 G4 A4 . C5 . B4 A4 G4 . A4 . . . . .',
    bass: 'A2 . . . A2 . . . G2 . . . G2 . . . F2 . . . F2 . . . E2 . . . E2 . E2 .',
    dr: 'K . H . S . H .',
  },
  dvorec: {
    bpm: 126,
    lead: 'G4 . D5 . C5 B4 C5 . A4 . F#4 . G4 . B4 . D5 G5 F#5 . E5 . D5 . E5 . C5 . A4 B4 C5 . B4 A4 G4 . A4 . F#4 . D4 . G4 . . . . .',
    bass: 'G2 . B2 . D3 . A2 . D3 . F#3 . G2 . B2 . G2 . D3 . F#3 . D3 . C3 . E3 . A2 . D3 . D2 . E2 . D2 . A2 . D3 . G2 . D3 . G2 .',
    dr: 'K . H . H .',
  },
};

export type SongName = keyof typeof TRACKS;
export interface Song {
  bpm: number;
  lead: string[];
  bass: string[];
  drums: string[];
}

export const SONGS = Object.fromEntries(
  Object.entries(TRACKS).map(([name, t]) => [
    name,
    { bpm: t.bpm, lead: t.lead.split(' '), bass: t.bass.split(' '), drums: t.dr.split(' ') },
  ]),
) as Record<SongName, Song>;

const NOTE_INDEX: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};
/** «A4» → 440 Гц. */
export function noteFrequency(note: string) {
  const m = note.match(/^([A-G][#b]?)(\d)$/);
  return m ? 440 * 2 ** ((NOTE_INDEX[m[1]] + Number(m[2]) * 12 - 57) / 12) : 0;
}
