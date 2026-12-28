import Phaser from 'phaser';

import { COLOR } from './constants';
import { setupPhone } from './pair';
import scenes from './scenes';

new Phaser.Game({
  width: 1280, // 32px * 40 tiles
  height: 640, // 32px * 20 tiles
  title: 'Inversion',
  url: import.meta.env.VITE_APP_HOMEPAGE,
  version: import.meta.env.VITE_APP_VERSION,
  scene: scenes,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: {
        x: 0,
        y: 1150,
      },
      debug: import.meta.env.DEV,
    },
  },
  disableContextMenu: import.meta.env.PROD,
  backgroundColor: COLOR.black,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  pixelArt: true,
});

setupPhone();
