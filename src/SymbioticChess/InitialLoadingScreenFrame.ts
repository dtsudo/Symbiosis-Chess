
import { black } from "../DTLibrary/DTColor.js";
import { GameFont } from "../DTLibrary/GameFont.js";
import { IDisplayOutput } from "../DTLibrary/IDisplay.js";
import { IFrame, getNextFrame } from "../DTLibrary/IFrame.js";
import { STANDARD_BACKGROUND_COLOR } from "./GlobalConstants.js";
import { GlobalState } from "./GlobalState.js";
import { generateInitialSessionState } from "./SessionState.js";
import { getTitleScreenFrame } from "./TitleScreenFrame.js";

let getInitialLoadingScreenFrame = function ({ globalState }: { globalState: GlobalState }): IFrame {

	let getNextFrame: getNextFrame = function ({ keyboardInput, mouseInput, previousKeyboardInput, previousMouseInput, displayProcessing, soundOutput, musicOutput, thisFrame }) {
		let isDoneLoadingDisplayProcessing = displayProcessing.load();
		let isDoneLoadingSounds = soundOutput.loadSounds();
		let isDoneLoadingMusic = musicOutput.loadMusic();

		if (!isDoneLoadingDisplayProcessing || !isDoneLoadingSounds || !isDoneLoadingMusic) 
			return thisFrame;

		let soundVolume: number | null = globalState.saveAndLoadData.loadSoundVolume();
		let musicVolume: number | null = globalState.saveAndLoadData.loadMusicVolume();

		soundOutput.setSoundVolume(soundVolume !== null ? soundVolume : 50);
		musicOutput.setMusicVolume(musicVolume !== null ? musicVolume : 50);

		let sessionState = generateInitialSessionState();
		globalState.saveAndLoadData.loadSessionState({ sessionState: sessionState });

		return getTitleScreenFrame({ globalState: globalState, sessionState: sessionState, soundOutput: soundOutput, musicOutput: musicOutput, displayProcessing: displayProcessing });
	};
	
	let render = function (displayOutput: IDisplayOutput) {
		displayOutput.drawRectangle(0, 0, displayOutput.getCanvasWidth(), displayOutput.getCanvasHeight(), STANDARD_BACKGROUND_COLOR, true);

		displayOutput.tryDrawText(
			Math.floor(displayOutput.getCanvasWidth() / 2) - 80,
			Math.floor(displayOutput.getCanvasHeight() / 2) + 33,
			"Loading...",
			GameFont.SimpleFont,
			32,
			black);
	};
	
	return {
		getNextFrame,
		render,
		getClickUrl: null,
		getCompletedAchievements: null
	};
};

export { getInitialLoadingScreenFrame };
