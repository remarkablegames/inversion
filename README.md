<p align="center">
  <img src="public/screenshot.png" alt="Inversion">
</p>

# Inversion

[![release](https://img.shields.io/github/v/release/remarkablegames/inversion)](https://github.com/remarkablegames/inversion/releases)
[![build](https://github.com/remarkablegames/inversion/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/inversion/actions/workflows/build.yml)

🔳 **Inversion** is a platformer puzzle where two players must come together to win.

This game was made for the [Global Game Jam 2022](https://globalgamejam.org/2022/games/inversion-7), where the theme was **duality**. Read the [blog post](https://remarkablegames.org/posts/inversion/) or watch the [YouTube video](https://youtu.be/V3I0JGlrtHk).

Play in your browser:

- [Wavedash](https://wavedash.com/games/inversion)
- [itch.io](https://remarkablegames.itch.io/inversion)
- [Newgrounds](https://www.newgrounds.com/portal/view/831514)
- [remarkablegames](https://remarkablegames.org/inversion/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/inversion/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/inversion/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/inversion/releases/latest/download/linux.zip)

## How to Play

- Move with WASD / arrows keys
- Press **Spacebar** or **I** to invert the player
- Press **R** to restart the level
- Avoid spikes and don't fall off the screen
- Beat the level by having both players come together

## Features

- 16 hand-crafted levels with increasing difficulty
- Background music and sound effects
- Minimalist pixel art

## Credits

- [benox3](https://github.com/benox3) - Programmer, Level Designer, Artist
- [remarkablemark](https://github.com/remarkablemark) - Programmer, Level Designer
- [emex](https://soundcloud.com/emex-music/inversion) - Composer
- [mikewesthad](https://github.com/mikewesthad) - [Tilemaps in Phaser 3](https://github.com/mikewesthad/phaser-3-tilemap-blog-posts)
- [0x72](https://itch.io/profile/0x72) - [16x16 Industrial Tileset](https://0x72.itch.io/16x16-industrial-tileset)

## Prerequisites

- [nvm](https://github.com/nvm-sh/nvm#readme)
- [Tiled](https://www.mapeditor.org/)

## Install

Clone the repository:

```sh
git clone https://github.com/remarkablegames/inversion.git
cd inversion
```

Use the Node.js version:

```sh
nvm use
```

Install the dependencies:

```sh
npm install
```

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the game in the development mode.

Open [http://localhost:1234](http://localhost:1234) to view it in the browser.

The page will reload if you make edits.

You will also see any errors in the console.

### `npm run build`

Builds the game for production to the `dist` folder.

It correctly bundles in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.

Your game is ready to be deployed!

### `npm run bundle`

Builds the game and packages it into a Zip file in the `dist` folder.

Your game can be uploaded to your server, [itch.io](https://itch.io/), etc.

## License

[MIT](LICENSE)
