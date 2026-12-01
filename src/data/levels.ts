import { key } from './key';

export const levels = [
  // 1
  {
    json: 'tilemaps/start.json',
    music: key.audio.A1,
    text: 'Arrow/WASD to move & jump',
  },

  // 2
  {
    json: 'tilemaps/invert.json',
    music: key.audio.A1,
    text: 'Press Spacebar/I to invert the player',
  },

  // 3
  {
    json: 'tilemaps/restart.json',
    music: key.audio.A2,
    text: 'Press R to restart the level',
  },

  // 4
  {
    json: 'tilemaps/spikes.json',
    music: key.audio.A2,
    text: 'Watch out for spikes',
  },

  // 5
  {
    json: 'tilemaps/down.json',
    music: key.audio.A2,
    text: "Don't look down",
  },

  // 6
  {
    json: 'tilemaps/precise.json',
    music: key.audio.A2,
    text: 'Jump carefully...',
  },

  // 7
  {
    json: 'tilemaps/asymmetrical.json',
    music: key.audio.A3,
    text: "Something's different",
  },

  // 8
  {
    json: 'tilemaps/ant.json',
    music: key.audio.A3,
    text: 'Go down the rabbit hole',
  },

  // 9
  {
    json: 'tilemaps/maze.json',
    music: key.audio.A4,
    text: 'Exit the maze',
  },

  // 10
  {
    json: 'tilemaps/dilbert.json',
    music: key.audio.A5,
    text: 'Face your troubles',
  },

  // 11
  {
    json: 'tilemaps/box.json',
    music: key.audio.A6,
    text: "Don't get boxed in",
  },

  // 12
  {
    json: 'tilemaps/pillars.json',
    music: key.audio.A7,
    text: 'Pillars are your foundation',
  },

  // 13
  {
    json: 'tilemaps/fall.json',
    music: key.audio.A8,
    text: 'Take a leap of faith',
  },

  // 14
  {
    json: 'tilemaps/challenge.json',
    music: key.audio.C1,
    text: 'Think carefully...',
  },

  // 15
  {
    json: 'tilemaps/gaps.json',
    music: key.audio.C2,
    text: 'Mind the gaps',
  },

  // 16
  {
    json: 'tilemaps/tetris.json',
    music: key.audio.C3,
    text: 'How many lines can you clear?',
  },
] as const;
