# Overview

This is a chess game made for the [Free-Software Purism Game Jam](https://itch.io/jam/free-software-purism-game-jam). In this game, Stockfish will play every other move for you. Use Stockfish's strength to win!

# How to execute the program

The game is delivered as a static site. Host the `built` folder as a static site, and navigate to `SymbiosisChess.html`.

# Licensing

##### Programming

The source code of this game is licensed under GPL 3.0. However, note that it uses dependencies and other assets that are licensed under different licenses.

Libraries used:
* Stockfish: see `built/Stockfish/LICENSE.txt` for more details.
* chess.js: see `src/ChessJs/LICENSE.txt` for more details.

##### Font

Font files created by:
* Metaflop, Simon Egli, Marco Mueller, Alexis Reigel
* Roboto Project Authors

See the `built/Data/Font/` folder for more details -- a `license.txt` file is located in each subfolder.

##### Images

Image files were created by:
* Aryeom Han
* Cburnett
* Kenney
* SuperTux development team
* Tyson Tan

See the `built/Data/Images/` folder for more details -- a `license.txt` file is located in each subfolder.

The Stockfish logo was designed by Klein Maetschke.

##### Sound effects

Sound effects were created by:
* Kenney

See the `built/Data/Sound/` folder for more details -- a `license.txt` file is located in each subfolder.

##### Music

Music tracks were created by:
* maou

See the `built/Data/Music/` folder for more details -- a `license.txt` file is located in each subfolder.

# How to compile the source code

The game is written in TypeScript. TypeScript uses the `tsconfig.json` file to determine the configuration settings for this project; notably, this file specifies that the source code is located in the `src` folder, and the output should be written to the `built` folder.

Install TypeScript and run the TypeScript compiler; this will compile the source code (i.e. the `.ts` files in the `src` folder) and create the corresponding javascript files.
