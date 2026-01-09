
const enum GameMusic {
	ChiptuneLevel1,
	ChiptuneLevel3
}

let getMusic = function (): GameMusic[] {
	return [
		GameMusic.ChiptuneLevel1,
		GameMusic.ChiptuneLevel3
	];
};

let getMusicInfo = function (music: GameMusic): { filename: string, flacFilename: string, volume: number } {
	switch (music) {
		case GameMusic.ChiptuneLevel1:
			return {
				filename: "JuhaniJunkala/Level1.ogg",
				flacFilename: "JuhaniJunkala/Level1.flac",
				volume: 0.07
			};
		case GameMusic.ChiptuneLevel3:
			return {
				filename: "JuhaniJunkala/Level3.ogg",
				flacFilename: "JuhaniJunkala/Level3.flac",
				volume: 0.07
			};
	}
};

export { GameMusic, getMusic, getMusicInfo };
