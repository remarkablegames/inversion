const audio = {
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
  jump: 'jump',
  lose: 'lose',
  win: 'win',
} as const;

export type AudioKey = keyof typeof audio;

export const key = {
  audio,

  image: {
    box: 'box',
    spike: 'spike',
    tiles: 'tiles',
  },

  scene: {
    boot: 'boot',
    game: 'game',
  },

  spritesheet: {
    player: 'player',
  },

  tilemap: {
    map: 'map',
  },
} as const;
