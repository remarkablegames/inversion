import { AUDIO } from './key';

export const LEVELS = [
  // 1
  {
    json: 'tilemaps/start.json',
    music: AUDIO.A1,
    text: 'Arrow/WASD to move & jump',
  },

  // 2
  {
    json: 'tilemaps/invert.json',
    music: AUDIO.A1,
    text: 'Press Spacebar/I to invert the player',
  },

  // 3
  {
    json: 'tilemaps/restart.json',
    music: AUDIO.A2,
    text: 'Press R to restart the level',
  },

  // 4
  {
    json: 'tilemaps/spikes.json',
    music: AUDIO.A2,
    text: 'Watch out for spikes',
  },

  // 5
  {
    json: 'tilemaps/down.json',
    music: AUDIO.A2,
    text: "Don't look down",
  },

  // 6
  {
    json: 'tilemaps/precise.json',
    music: AUDIO.A2,
    text: 'Jump carefully...',
  },

  // 7
  {
    json: 'tilemaps/asymmetrical.json',
    music: AUDIO.A3,
    text: "Something's different",
  },

  // 8
  {
    json: 'tilemaps/ant.json',
    music: AUDIO.A3,
    text: 'Go down the rabbit hole',
  },

  // 9
  {
    json: 'tilemaps/maze.json',
    music: AUDIO.A4,
    text: 'Exit the maze',
  },

  // 10
  {
    json: 'tilemaps/dilbert.json',
    music: AUDIO.A5,
    text: 'Face your troubles',
  },

  // 11
  {
    json: 'tilemaps/box.json',
    music: AUDIO.A6,
    text: "Don't get boxed in",
  },

  // 12
  {
    json: 'tilemaps/pillars.json',
    music: AUDIO.A7,
    text: 'Pillars are your foundation',
  },

  // 13
  {
    json: 'tilemaps/fall.json',
    music: AUDIO.A8,
    text: 'Take a leap of faith',
  },

  // 14
  {
    json: 'tilemaps/challenge.json',
    music: AUDIO.C1,
    text: 'Think carefully...',
  },

  // 15
  {
    json: 'tilemaps/gaps.json',
    music: AUDIO.C2,
    text: 'Mind the gaps',
  },

  // 16
  {
    json: 'tilemaps/tetris.json',
    music: AUDIO.C3,
    text: 'How many lines can you clear?',
  },
] as const;
