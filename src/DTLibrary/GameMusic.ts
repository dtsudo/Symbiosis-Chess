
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

let getMusicInfo = function (music: GameMusic): { filename: string, volume: number } {
	switch (music) {
		case GameMusic.ChiptuneLevel1:
			return {
				filename: "JuhaniJunkala/Level1.ogg",
				volume: 0.07
			};
		case GameMusic.ChiptuneLevel3:
			return {
				filename: "JuhaniJunkala/Level3.ogg",
				volume: 0.07
			};
	}
};

export { GameMusic, getMusic, getMusicInfo };
