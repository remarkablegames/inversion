import Phaser from 'phaser';

import { key, levels } from '../data';
import { PlayerType } from '../sprites';

export default class Boot extends Phaser.Scene {
  constructor() {
    super(key.scene.boot);
  }

  preload() {
    this.load.spritesheet(
      key.spritesheet.player,
      'spritesheets/0x72-industrial-player-32px-extruded.png',
      {
        frameWidth: 32,
        frameHeight: 32,
        margin: 1,
        spacing: 2,
      },
    );

    this.load.image(key.image.box, 'images/box.png');
    this.load.image(key.image.spike, 'images/0x72-industrial-spike.png');
    this.load.image(
      key.image.tiles,
      'tilesets/0x72-industrial-tileset-32px-extruded.png',
    );

    this.load.audio(key.audio.jump, 'audio/jump.ogg');
    this.load.audio(key.audio.lose, 'audio/lose.ogg');
    this.load.audio(key.audio.win, 'audio/win.ogg');
  }

  create() {
    this.scene.start(key.scene.game, {
      activePlayer: PlayerType.A,
      level: this.getLevel(),
    });
  }

  private getLevel(): number {
    const searchParams = new URLSearchParams(location.search);
    const level = parseInt(searchParams.get('level') ?? '');
    if (!level || level < 1 || level > levels.length) {
      return 1;
    }
    return level;
  }
}
