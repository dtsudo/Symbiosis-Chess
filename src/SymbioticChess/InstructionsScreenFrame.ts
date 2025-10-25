
import { black } from "../DTLibrary/DTColor.js";
import { GameFont } from "../DTLibrary/GameFont.js";
import { STANDARD_BACKGROUND_COLOR } from "./GlobalConstants.js";
import { IFrame, getNextFrame } from "../DTLibrary/IFrame.js";
import { GlobalState } from "./GlobalState.js";
import { SessionState } from "./SessionState.js";
import { IDisplayOutput, IDisplayProcessing } from "../DTLibrary/IDisplay.js";
import { IMusicOutput } from "../DTLibrary/IMusicOutput.js";
import { ISoundOutput } from "../DTLibrary/ISoundOutput.js";
import { getSoundAndMusicVolumePicker } from "./SoundAndMusicVolumePicker.js";
import { VolumePickerColor } from "./VolumePickerColor.js";
import { GameMusic } from "../DTLibrary/GameMusic.js";
import { Key } from "../DTLibrary/IKeyboard.js";
import { Button, getButton, STANDARD_CLICK_COLOR, STANDARD_HOVER_COLOR, STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR } from "./Button.js";
import { GameSound } from "../DTLibrary/GameSound.js";
import { getTitleScreenFrame } from "./TitleScreenFrame.js";
import { getGameFrame } from "./GameFrame.js";
import { getInitialGameState, processMove } from "./GameState.js";
import { Opponent } from "./Opponent.js";
import { convertMoveLanToMoveInfo } from "./MoveInfo.js";

let getInstructionsScreenFrame = function ({ globalState, sessionState, soundOutput, musicOutput, displayProcessing }: { globalState: GlobalState, sessionState: SessionState, soundOutput: ISoundOutput, musicOutput: IMusicOutput, displayProcessing: IDisplayProcessing }): IFrame {

	let volumePicker = getSoundAndMusicVolumePicker({
		xPos: 0,
		yPos: 0,
		initialSoundVolume: soundOutput.getSoundVolume(),
		initialMusicVolume: musicOutput.getMusicVolume(),
		color: VolumePickerColor.Black,
		scalingFactor: globalState.isDesktop ? 1 : 2
	});

	let continueButton: Button = getButton({
		x: 0,
		y: 0,
		width: 300,
		height: 100,
		backgroundColor: STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR,
		hoverColor: STANDARD_HOVER_COLOR,
		clickColor: STANDARD_CLICK_COLOR,
		text: "Begin",
		textXOffset: 108,
		textYOffset: 38,
		font: GameFont.Roboto,
		fontSize: 32,
		isDesktop: globalState.isDesktop
	});	

	let updateUI = function (displayProcessing: IDisplayProcessing) {
		continueButton.setX(Math.floor(displayProcessing.getCanvasWidth() / 2) - 150);
		continueButton.setY(displayProcessing.getCanvasHeight() - 590);
	};

	updateUI(displayProcessing);

	let getNextFrame: getNextFrame = function ({ keyboardInput, mouseInput, previousKeyboardInput, previousMouseInput, displayProcessing, soundOutput, musicOutput, thisFrame }) {

		updateUI(displayProcessing);

		volumePicker.processFrame({ mouseInput, previousMouseInput });
		soundOutput.setSoundVolume(volumePicker.getCurrentSoundVolume());
		musicOutput.setMusicVolume(volumePicker.getCurrentMusicVolume());
		globalState.saveAndLoadData.saveSoundAndMusicVolume({ soundVolume: soundOutput.getSoundVolume(), musicVolume: musicOutput.getMusicVolume() });

		let wasButtonClicked = continueButton.processFrame({ mouseInput }).wasClicked;

		if (wasButtonClicked) {
			soundOutput.playSound(GameSound.Click, 100);

			let isPlayerWhite: boolean;

			if (sessionState.wasPlayerWhiteLastGame === null)
				isPlayerWhite = true;
			else if (sessionState.wasPlayerWhiteLastGame)
				isPlayerWhite = false;
			else
				isPlayerWhite = true;

			sessionState.wasPlayerWhiteLastGame = isPlayerWhite;

			sessionState.hasStarted = true;

			sessionState.gameState = getInitialGameState({
				isPlayerWhite: isPlayerWhite,
				numAskStockfishPower: 1,
				numGetEvalPower: 1,
				numGetOpponentResponsePower: 1,
				numGetPieceToMovePower: 1,
				opponent: Opponent.Opponent5,
				customOpponentSkillLevel: null
			});

			return getGameFrame({ globalState, sessionState, soundOutput, musicOutput, displayProcessing });
		}

		if (keyboardInput.isPressed(Key.Esc) && !previousKeyboardInput.isPressed(Key.Esc)) {
			soundOutput.playSound(GameSound.Click, 100);
			return getTitleScreenFrame({ globalState, sessionState, soundOutput, musicOutput, displayProcessing });
		}

		return thisFrame;
	};

	let render = function (displayOutput: IDisplayOutput) {
		displayOutput.drawRectangle(0, 0, displayOutput.getCanvasWidth(), displayOutput.getCanvasHeight(), STANDARD_BACKGROUND_COLOR, true);

		displayOutput.drawText(
			Math.floor(displayOutput.getCanvasWidth() / 2) - 167,
			displayOutput.getCanvasHeight() - 100,
			"Instructions",
			GameFont.Roboto,
			64,
			black);

		volumePicker.render(displayOutput);

		continueButton.render(displayOutput);

		displayOutput.drawText(
			Math.floor(displayOutput.getCanvasWidth() / 2) - (displayOutput.isLandscapeOrientation() ? 280 : 300),
			displayOutput.getCanvasHeight() - 200,
			"Stockfish is the strongest chess engine in the world. \n"
				+ "\n"
				+ "Stockfish will play every other move on your behalf. \n"
				+ "Use its strength to defeat your opponent!\n"
				+ "\n"
				+ "You have 4 additional abilities that can be used once per game: \n"
				+ "* Ask Stockfish: Ask Stockfish to play your next move \n"
				+ "* Get evaluation: Get Stockfish's analysis of the current board \n"
				+ "   position \n"
				+ "* Get piece to move: Reveals which piece you should move \n"
				+ "* Get opponent's response: Reveals your opponent's next move \n"
				+ "   in the principal variation \n",
			GameFont.Roboto,
			22,
			black);
	};

	return {
		getNextFrame,
		render,
		getClickUrl: null,
		getCompletedAchievements: null
	};
};

export { getInstructionsScreenFrame };
