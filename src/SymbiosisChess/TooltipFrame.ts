
import { black, white } from "../DTLibrary/DTColor.js";
import { GameFont } from "../DTLibrary/GameFont.js";
import { STANDARD_BACKGROUND_COLOR } from "./GlobalConstants.js";
import { IFrame, getNextFrame } from "../DTLibrary/IFrame.js";
import { GlobalState } from "./GlobalState.js";
import { SessionState } from "./SessionState.js";
import { IDisplayOutput, IDisplayProcessing } from "../DTLibrary/IDisplay.js";
import { IMusicOutput } from "../DTLibrary/IMusicOutput.js";
import { ISoundOutput } from "../DTLibrary/ISoundOutput.js";
import { Button, getButton, STANDARD_CLICK_COLOR, STANDARD_HOVER_COLOR, STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR } from "./Button.js";
import { GameSound } from "../DTLibrary/GameSound.js";

const enum TooltipType {
	AskStockfish,
	GetEval,
	GetPieceToMove,
	GetOpponentResponse,
	DoublePower
}

let getTooltipFrame = function ({
			tooltipType,
			isStartOfGame, 
			gameFrame,
			globalState,
			sessionState,
			soundOutput,
			musicOutput,
			displayProcessing
		}: {
			tooltipType: TooltipType,
			isStartOfGame: boolean,
			gameFrame: IFrame,
			globalState: GlobalState,
			sessionState: SessionState,
			soundOutput: ISoundOutput,
			musicOutput: IMusicOutput,
			displayProcessing: IDisplayProcessing
		}): IFrame {

	let gameFrameWidth = displayProcessing.getCanvasWidth();
	let gameFrameHeight = displayProcessing.getCanvasHeight();

	let title: string;
	let description: string;
	let titleXOffset: number;

	switch (tooltipType) {
		case TooltipType.AskStockfish:
			sessionState.hasDisplayedAskStockfishTooltip = true;
			title = "Ask Stockfish";
			description = "Ask Stockfish to play your next move.";
			titleXOffset = 152;
			break;
		case TooltipType.GetEval:
			sessionState.hasDisplayedGetEvalTooltip = true;
			title = "Get evaluation";
			description = "Get Stockfish's analysis of the current board \n" + "position.";
			titleXOffset = 155;
			break;
		case TooltipType.GetPieceToMove:
			sessionState.hasDisplayedGetPieceToMoveTooltip = true;
			title = "Get piece to move";
			description = "Reveals which piece you should move.";
			titleXOffset = 181;
			break;
		case TooltipType.GetOpponentResponse:
			sessionState.hasDisplayedGetOpponentResponseTooltip = true;
			title = "Get opponent's response";
			description = "Reveals your opponent's next move in the \n" + "principal variation.";
			titleXOffset = 230;
			break;
		case TooltipType.DoublePower:
			sessionState.hasDisplayedDoublePowerTooltip = true;
			title = "Double power";
			description = "Each power can now be used twice per game.";
			titleXOffset = 202;
			break;
	}

	globalState.saveAndLoadData.saveSessionState({ sessionState });

	if (isStartOfGame) {
		if (tooltipType !== TooltipType.DoublePower) {
			title = "New Power: " + title;
			titleXOffset += 34;
			description = description + "\n\n" + "This power can be used once per game.";
		} else {
			title = "New Upgrade: " + title;
		}
	} else {
		title = "Power: " + title;
	}

	let okButton: Button = getButton({
		x: 0,
		y: 0,
		width: 300,
		height: 100,
		roundedCornerRadius: 10,
		backgroundColor: STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR,
		hoverColor: STANDARD_HOVER_COLOR,
		clickColor: STANDARD_CLICK_COLOR,
		text: "OK",
		textXOffset: 131,
		textYOffset: 40,
		font: GameFont.Roboto,
		fontSize: 28,
		isDesktop: globalState.isDesktop
	});

	let updateUI = function (displayProcessing: IDisplayProcessing) {
		okButton.setX(Math.floor(displayProcessing.getCanvasWidth() / 2) - 150);
		okButton.setY(displayProcessing.getCanvasHeight() - 500);
	};

	updateUI(displayProcessing);

	let getNextFrame: getNextFrame = function ({ keyboardInput, mouseInput, previousKeyboardInput, previousMouseInput, displayProcessing, soundOutput, musicOutput, thisFrame, elapsedMicrosThisFrame }) {

		updateUI(displayProcessing);

		let wasButtonClicked = okButton.processFrame({ mouseInput }).wasClicked;

		if (wasButtonClicked) {
			soundOutput.playSound(GameSound.Click, 100);
			return gameFrame;
		}

		return thisFrame;
	};

	let render = function (displayOutput: IDisplayOutput) {

		if (displayOutput.getCanvasWidth() === gameFrameWidth && displayOutput.getCanvasHeight() === gameFrameHeight)
			gameFrame.render(displayOutput);
		else
			displayOutput.drawRectangle(0, 0, displayOutput.getCanvasWidth(), displayOutput.getCanvasHeight(), STANDARD_BACKGROUND_COLOR, true);

		displayOutput.drawRoundedRectangle(
			Math.floor(displayOutput.getCanvasWidth() / 2) - 300,
			displayOutput.getCanvasHeight() - 600,
			600,
			500,
			10,
			white,
			true);

		displayOutput.drawRoundedRectangle(
			Math.floor(displayOutput.getCanvasWidth() / 2) - 300,
			displayOutput.getCanvasHeight() - 600,
			600,
			500,
			10,
			black,
			false);

		displayOutput.drawText(
			Math.floor(displayOutput.getCanvasWidth() / 2) - titleXOffset,
			displayOutput.getCanvasHeight() - 125,
			title,
			GameFont.Roboto,
			32,
			black);

		displayOutput.drawText(
			Math.floor(displayOutput.getCanvasWidth() / 2) - 200,
			displayOutput.getCanvasHeight() - 175,
			description,
			GameFont.Roboto,
			20,
			black);

		okButton.render(displayOutput);
	};

	return {
		getNextFrame,
		render,
		getClickUrl: null,
		getCompletedAchievements: null
	};
};

export { TooltipType, getTooltipFrame };
