
const enum GameMusic {
	Scifi
}

let getMusic = function (): GameMusic[] {
	return [
		GameMusic.Scifi
	];
};

let getMusicInfo = function (music: GameMusic): { filename: string, flacFilename: string | null, volume: number } {
	switch (music) {
		case GameMusic.Scifi:
			return {
				filename: "Maou/sci-fi_theme.mp3",
				flacFilename: null,
				volume: 0.25
			};
	}
};

export { GameMusic, getMusic, getMusicInfo };
