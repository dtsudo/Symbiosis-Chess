
import { black } from "../DTLibrary/DTColor.js";
import { GameFont } from "../DTLibrary/GameFont.js";
import { IDisplayOutput, IDisplayProcessing } from "../DTLibrary/IDisplay.js";
import { IFrame, getNextFrame } from "../DTLibrary/IFrame.js";
import { STANDARD_BACKGROUND_COLOR } from "./GlobalConstants.js";
import { GlobalState } from "./GlobalState.js";
import { generateInitialSessionState } from "./SessionState.js";
import { getTitleScreenFrame } from "./TitleScreenFrame.js";
import { GameImage } from "../DTLibrary/GameImage.js";

let getInitialLoadingScreenFrame = function ({ globalState }: { globalState: GlobalState }): IFrame {

	let isDoneLoadingDisplayProcessing = false;
	let isDoneLoadingSounds = false;
	let isDoneLoadingMusic = false;

	let getNextFrame: getNextFrame = function ({ keyboardInput, mouseInput, previousKeyboardInput, previousMouseInput, displayProcessing, soundOutput, musicOutput, thisFrame }) {
		isDoneLoadingDisplayProcessing = displayProcessing.load();
		isDoneLoadingSounds = soundOutput.loadSounds();
		isDoneLoadingMusic = musicOutput.loadMusic();

		if (!isDoneLoadingDisplayProcessing || !isDoneLoadingSounds || !isDoneLoadingMusic) 
			return thisFrame;

		// Prevents lag when the ChooseOpponentFrame is rendered for the first time
		preloadImages({ displayProcessing });
		
		let soundVolume: number | null = globalState.saveAndLoadData.loadSoundVolume();
		let musicVolume: number | null = globalState.saveAndLoadData.loadMusicVolume();

		soundOutput.setSoundVolume(soundVolume !== null ? soundVolume : 50);
		musicOutput.setMusicVolume(musicVolume !== null ? musicVolume : 50);

		let sessionState = generateInitialSessionState();
		globalState.saveAndLoadData.loadSessionState({ sessionState: sessionState });
		
		return getTitleScreenFrame({ globalState: globalState, sessionState: sessionState, soundOutput: soundOutput, musicOutput: musicOutput, displayProcessing: displayProcessing });
	};
	
	let preloadImages = function ({ displayProcessing }: { displayProcessing: IDisplayProcessing }) {
		
		let imagesToPreload = [GameImage.Konqi, GameImage.Katie, GameImage.Stockfish, GameImage.Kiki, GameImage.Tux, GameImage.Wilber];
		
		let offscreenCanvas = displayProcessing.getOffscreenCanvasImage({ width: 50, height: 50 });
		
		for (let image of imagesToPreload) {
			offscreenCanvas.drawImageRotatedClockwise(
				image,
				0,
				0,
				displayProcessing.getWidth(image),
				displayProcessing.getHeight(image),
				0,
				0,
				0,
				10,
				null);
		}
	};
	
	let render = function (displayOutput: IDisplayOutput) {
		displayOutput.drawRectangle(0, 0, displayOutput.getCanvasWidth(), displayOutput.getCanvasHeight(), STANDARD_BACKGROUND_COLOR, true);

		let text = "Loading... \n";

		if (globalState.debugMode) {
			text += isDoneLoadingDisplayProcessing
				? "Images/fonts: complete \n"
				: "Images/fonts: still loading \n";
			text += isDoneLoadingSounds
				? "Sound: complete \n"
				: "Sound: still loading \n";
			text += isDoneLoadingMusic
				? "Music: complete \n"
				: "Music: still loading \n";
		}

		displayOutput.tryDrawText(
			Math.floor(displayOutput.getCanvasWidth() / 2) - 80,
			Math.floor(displayOutput.getCanvasHeight() / 2) + 33,
			text,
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
