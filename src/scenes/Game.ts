import Phaser from 'phaser';

import { COLOR, KEY, LEVELS, TILE } from '../constants';
import { phone } from '../phone';
import { Player, PlayerType } from '../sprites';
import type { AudioKey } from '../types';
import { analytics } from '../utils';

export default class Game extends Phaser.Scene {
  private activePlayer: PlayerType = PlayerType.A;
  private groundLayer!: Phaser.Tilemaps.TilemapLayer;
  private isPlayerDead!: boolean;
  private levelData!: {
    level: number;
    json: string;
    music: AudioKey;
    text: string;
  };
  private levelStartTime!: number;
  private music?: Phaser.Sound.BaseSound | Phaser.Sound.NoAudioSound;
  private playerA!: Player;
  private playerB!: Player;
  private spikeGroup!: Phaser.Physics.Arcade.StaticGroup;
  private tilemapKey!: string;

  constructor() {
    super(KEY.SCENE.GAME);
  }

  /**
   * Initializes level.
   */
  init(data: { level: number; activePlayer: PlayerType }) {
    const { level } = data;
    const levelData = LEVELS[level - 1];
    this.activePlayer = data.activePlayer;

    if (levelData) {
      this.levelData = {
        ...levelData,
        level,
      };
      analytics.send('level_start', { level });
      this.levelStartTime = Date.now();
    } else {
      // restart at level 1 when there are no more levels
      this.scene.start(KEY.SCENE.GAME, {
        activePlayer: this.activePlayer,
        level: 1,
      });
    }
  }

  /**
   * Preloads map and music.
   */
  preload() {
    this.tilemapKey = `${KEY.TILEMAP.MAP}${String(this.levelData.level)}`;
    this.load.tilemapTiledJSON(this.tilemapKey, this.levelData.json);
    this.load.audio(KEY.AUDIO[this.levelData.music], [
      `audio/${this.levelData.music}.ogg`,
      `audio/${this.levelData.music}.mp3`,
    ]);
  }

  /**
   * Creates game objects.
   */
  create() {
    this.isPlayerDead = false;

    const map = this.make.tilemap({ key: this.tilemapKey });

    // First half of screen has white background
    this.add.rectangle(
      0,
      0,
      map.widthInPixels,
      map.heightInPixels * 2,
      COLOR.whiteHex,
    );

    const tiles = map.addTilesetImage(
      '0x72-industrial-tileset-32px-extruded',
      KEY.IMAGE.TILES,
    );
    if (!tiles) {
      throw new Error('Failed to add tileset image');
    }

    this.groundLayer = map.createLayer(
      'Ground',
      tiles,
    ) as Phaser.Tilemaps.TilemapLayer;

    this.spawnPlayers(map);
    this.overlapPlayers(this.playerA, this.playerB);

    // Collide the player against the ground layer
    this.groundLayer.setCollisionByProperty({ collides: true });
    this.physics.world.addCollider(this.playerA, this.groundLayer);
    this.physics.world.addCollider(this.playerB, this.groundLayer);

    // The map contains a row of spikes. The spike only take a small sliver of the tile graphic, so
    // if we let arcade physics treat the spikes as colliding, the player will collide while the
    // sprite is hovering over the spikes. We'll remove the spike tiles and turn them into sprites
    // so that we give them a more fitting hitbox
    this.spikeGroup = this.physics.add.staticGroup();
    const boxGroup = this.physics.add.group();
    this.groundLayer.forEachTile((tile) => {
      if (tile.index === TILE.SPIKE) {
        const spike = this.spikeGroup.create(
          tile.getCenterX(),
          tile.getCenterY(),
          KEY.IMAGE.SPIKE,
        ) as Phaser.Physics.Arcade.Sprite;

        // The map has spikes rotated in Tiled (z key), so parse out that angle to the correct body placement
        spike.rotation = tile.rotation;
        const spikeBody = spike.body as Phaser.Physics.Arcade.StaticBody;
        spike.setTint(COLOR.redHex);

        switch (spike.angle) {
          case 0:
            spikeBody.setSize(32, 6).setOffset(0, 26);
            break;

          case -90:
            spikeBody.setSize(6, 32).setOffset(26, 0);
            break;

          case 90:
            spikeBody.setSize(6, 32).setOffset(0, 0);
            break;
        }

        this.groundLayer.removeTileAt(tile.x, tile.y);
      }

      if (tile.index === 6) {
        const box = boxGroup.create(
          tile.getCenterX(),
          tile.getCenterY(),
          KEY.IMAGE.BOX,
        ) as Phaser.Physics.Arcade.Sprite;
        box.setFriction(1).setTint(COLOR.blueHex);
        this.groundLayer.removeTileAt(tile.x, tile.y);
      }
    });

    [this.playerA, this.playerB, boxGroup, this.groundLayer].forEach((object) =>
      this.physics.world.addCollider(object, boxGroup),
    );

    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    this.renderText();
    this.renderLevel(map);
    this.renderTitle(map);

    const inputKeyboard = this.input.keyboard;
    if (!inputKeyboard) {
      throw new Error('Keyboard input is not available');
    }

    // invert
    ['keydown-SPACE', 'keydown-I'].forEach((event) =>
      inputKeyboard.on(event, () => {
        this.invertPlayers();
      }),
    );

    // restart
    const restart = () => {
      analytics.send('level_start', {
        level: this.levelData.level,
        restart: 'input',
        time: Date.now() - this.levelStartTime,
      });
      this.sound.play(KEY.AUDIO.WIN, { rate: 50, volume: 0.5 });
      this.scene.restart({
        activePlayer: this.activePlayer,
        level: this.levelData.level,
      });
    };
    inputKeyboard.on('keydown-R', restart);
    phone.play(this.levelData.level, this.invertPlayers.bind(this), restart);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, phone.pause.bind(phone));

    // start music loop
    if (!this.music) {
      this.playMusic();
    }

    // preload the next level while this one is played
    this.preloadNextLevel();
  }

  /**
   * Preloads the next level's map and music in the background.
   */
  private preloadNextLevel() {
    const nextLevelData = LEVELS[this.levelData.level];
    if (!nextLevelData) {
      return;
    }

    const nextLevel = this.levelData.level + 1;
    const tilemapKey = `${KEY.TILEMAP.MAP}${String(nextLevel)}`;
    if (!this.cache.tilemap.exists(tilemapKey)) {
      this.load.tilemapTiledJSON(tilemapKey, nextLevelData.json);
    }

    const musicKey = KEY.AUDIO[nextLevelData.music];
    if (!this.cache.audio.exists(musicKey)) {
      this.load.audio(musicKey, [
        `audio/${nextLevelData.music}.ogg`,
        `audio/${nextLevelData.music}.mp3`,
      ]);
    }

    if (this.load.list.size > 0) {
      this.load.start();
    }
  }

  /**
   * Plays music.
   */
  private playMusic() {
    if (this.load.progress !== 1) {
      setTimeout(() => {
        this.playMusic();
      }, 150);
      return;
    }

    try {
      this.music = this.sound.add(this.levelData.music, {
        volume: 0.5,
      });
      this.music.play();
      this.music.once('complete', () => {
        this.playMusic();
      });
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
    }
  }

  /**
   * Inverts players.
   */
  private invertPlayers() {
    this.activePlayer =
      this.activePlayer === PlayerType.A ? PlayerType.B : PlayerType.A;
    this.sound.play(KEY.AUDIO.WIN, { rate: 1.5, volume: 0.5 });
    this.playerA.toggleInversion();
    this.playerB.toggleInversion();
    analytics.send('invert', { level: this.levelData.level });
  }

  /**
   * Instantiate player instances at the location of the spawn point object in the Tiled map.
   */
  private spawnPlayers(map: Phaser.Tilemaps.Tilemap) {
    Object.values(PlayerType).forEach((playerType) => {
      const spawnPoint = map.findObject(
        'Objects',
        (object) => object.name === `Spawn${playerType}`,
      );

      this[`player${playerType}`] = new Player(
        this,
        spawnPoint?.x ?? 0,
        spawnPoint?.y ?? 0,
        this.activePlayer !== playerType, // inverted
        playerType,
      );
    });
  }

  /**
   * Wins and goes to next level when players overlap.
   */
  private overlapPlayers(playerA: Player, playerB: Player) {
    this.physics.add.overlap(
      playerA,
      playerB,
      () => {
        this.sound.play(KEY.AUDIO.WIN, { rate: 3, volume: 0.5 });
        const { level } = this.levelData;
        analytics.send('level_end', {
          level,
          time: Date.now() - this.levelStartTime,
        });
        this.scene.start(KEY.SCENE.GAME, {
          activePlayer: this.activePlayer,
          level: level + 1,
        });
      },
      undefined,
      this,
    );
  }

  /**
   * Displays text on the top-left of the screen.
   */
  private renderText() {
    if (this.levelData.text) {
      this.add
        .text(32, 32, this.levelData.text, {
          font: '18px monospace',
          color: COLOR.black,
        })
        .setScrollFactor(0);
    }
  }

  /**
   * Displays level number on the top-right of the screen.
   */
  private renderLevel(map: Phaser.Tilemaps.Tilemap) {
    this.add
      .text(
        map.widthInPixels - 124,
        32,
        `Level ${String(this.levelData.level)}`,
        {
          font: '18px monospace',
          color: COLOR.white,
        },
      )
      .setScrollFactor(0);
  }

  /**
   * Displays title in the center of the screen.
   */
  private renderTitle(map: Phaser.Tilemaps.Tilemap) {
    if (this.levelData.level > 1) {
      return;
    }
    [COLOR.white, COLOR.black].forEach((textColor) => {
      const text = this.add
        .text(map.widthInPixels / 2, map.heightInPixels / 2, 'INVERSION', {
          font: '180px Arial',
          color: textColor,
        })
        .setOrigin(0.5)
        .setScrollFactor(0);
      if (textColor === COLOR.black) {
        text.setCrop(0, 0, 495, map.heightInPixels);
      }
    });
  }

  /**
   * Game loop.
   */
  update() {
    if (this.isPlayerDead) {
      return;
    }

    this.playerA.update();
    this.playerB.update();

    if (
      this.playerA.y > this.groundLayer.height ||
      this.playerB.y > this.groundLayer.height ||
      this.physics.world.overlap(this.playerA, this.spikeGroup) ||
      this.physics.world.overlap(this.playerB, this.spikeGroup)
    ) {
      // Flag that the player is dead so that we can stop update from running in the future
      this.isPlayerDead = true;

      this.sound.play(KEY.AUDIO.LOSE, { volume: 0.5 });
      this.cameras.main.shake(100, 0.05);
      this.cameras.main.fade(250, 0, 0, 0);

      // Freeze the player to leave them on screen while fading but remove the marker immediately
      this.playerA.freeze();
      this.playerB.freeze();

      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.playerA.destroy();
        this.playerB.destroy();

        this.scene.restart({
          activePlayer: this.activePlayer,
          level: this.levelData.level,
        });

        analytics.send('level_start', {
          level: this.levelData.level,
          restart: 'dead',
          time: Date.now() - this.levelStartTime,
        });
      });
    }
  }
}
