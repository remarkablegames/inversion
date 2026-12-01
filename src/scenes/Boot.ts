import Phaser from 'phaser';

import { KEY, LEVELS } from '../constants';
import { PlayerType } from '../sprites';

export default class Boot extends Phaser.Scene {
  constructor() {
    super(KEY.SCENE.BOOT);
  }

  preload() {
    this.load.spritesheet(
      KEY.SPRITESHEET.PLAYER,
      'spritesheets/0x72-industrial-player-32px-extruded.png',
      {
        frameWidth: 32,
        frameHeight: 32,
        margin: 1,
        spacing: 2,
      },
    );

    this.load.image(KEY.IMAGE.BOX, 'images/box.png');
    this.load.image(KEY.IMAGE.SPIKE, 'images/0x72-industrial-spike.png');
    this.load.image(
      KEY.IMAGE.TILES,
      'tilesets/0x72-industrial-tileset-32px-extruded.png',
    );

    this.load.audio(KEY.AUDIO.JUMP, ['audio/jump.ogg', 'audio/jump.mp3']);
    this.load.audio(KEY.AUDIO.LOSE, ['audio/lose.ogg', 'audio/lose.mp3']);
    this.load.audio(KEY.AUDIO.WIN, ['audio/win.ogg', 'audio/win.mp3']);
  }

  create() {
    this.scene.start(KEY.SCENE.GAME, {
      activePlayer: PlayerType.A,
      level: this.getLevel(),
    });
  }

  private getLevel(): number {
    const searchParams = new URLSearchParams(location.search);
    const level = parseInt(searchParams.get('level') ?? '');
    if (!level || level < 1 || level > LEVELS.length) {
      return 1;
    }
    return level;
  }
}
