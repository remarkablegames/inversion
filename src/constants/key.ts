export const AUDIO = {
  A1: 'A1',
  A2: 'A2',
  A3: 'A3',
  A4: 'A4',
  A5: 'A5',
  A6: 'A6',
  A7: 'A7',
  A8: 'A8',
  C1: 'C1',
  C2: 'C2',
  C3: 'C3',
  JUMP: 'jump',
  LOSE: 'lose',
  WIN: 'win',
} as const;

export const IMAGE = {
  BOX: 'box',
  SPIKE: 'spike',
  TILES: 'tiles',
} as const;

export const SCENE = {
  BOOT: 'boot',
  GAME: 'game',
} as const;

export const SPRITESHEET = {
  PLAYER: 'player',
} as const;

export const TILEMAP = {
  MAP: 'map',
} as const;
