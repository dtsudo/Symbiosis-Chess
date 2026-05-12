
import { GameFont } from "../DTLibrary/GameFont.js";
import { GameSound } from "../DTLibrary/GameSound.js";
import { IDisplayOutput } from "../DTLibrary/IDisplay.js";
import { IMouse } from "../DTLibrary/IMouse.js";
import { ISoundOutput } from "../DTLibrary/ISoundOutput.js";
import { Button, getButton, STANDARD_CLICK_COLOR, STANDARD_HOVER_COLOR, STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR } from "./Button.js";
import { GameState, processAskStockfishPower, processGetEvalPower, processGetOpponentResponsePower, processGetPieceToMovePower } from "./GameState.js";
import { GlobalState } from "./GlobalState.js";
import { TooltipType } from "./TooltipFrame.js";
import { getUsePowerButton } from "./UsePowerButton.js";

let getGameFrameButtons = function ({ globalState, gameState, isLandscapeOrientation }: { globalState: GlobalState, gameState: GameState, isLandscapeOrientation: boolean }) {

	let askStockfishPowerButton = getUsePowerButton({
		x: 0,
		y: 0,
		text: "Ask Stockfish",
		textXOffset: 12,
		textYOffset: 35,
		isDesktop: globalState.isDesktop
	});

	let getEvalButton = getUsePowerButton({
		x: 0,
		y: 0,
		text: "Get evaluation",
		textXOffset: 9,
		textYOffset: 35,
		isDesktop: globalState.isDesktop
	});

	let getPieceToMoveButton = getUsePowerButton({
		x: 0,
		y: 0,
		text: "Get piece" + "\n" + "to move",
		textXOffset: 26,
		textYOffset: 27,
		isDesktop: globalState.isDesktop
	});

	let getBestOpponentResponseButton = getUsePowerButton({
		x: 0,
		y: 0,
		text: "Get opponent's" + "\n" + "response",
		textXOffset: 6,
		textYOffset: 27,
		isDesktop: globalState.isDesktop
	});

	let resignButton: Button = getButton({
		x: 0,
		y: 0,
		width: 200,
		height: 80,
		roundedCornerRadius: 10,
		backgroundColor: STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR,
		hoverColor: STANDARD_HOVER_COLOR,
		clickColor: STANDARD_CLICK_COLOR,
		text: "Resign",
		textXOffset: 59,
		textYOffset: 30,
		font: GameFont.Roboto,
		fontSize: 27,
		isDesktop: globalState.isDesktop
	});	

	let updateUI = function () {
		if (isLandscapeOrientation) {
			askStockfishPowerButton.setX(0);
			askStockfishPowerButton.setY(472);

			getEvalButton.setX(0);
			getEvalButton.setY(354);

			getPieceToMoveButton.setX(0);
			getPieceToMoveButton.setY(236);

			getBestOpponentResponseButton.setX(0);
			getBestOpponentResponseButton.setY(118);

			resignButton.setX(0);
			resignButton.setY(0);
		} else {
			askStockfishPowerButton.setX(0);
			askStockfishPowerButton.setY(118);

			getEvalButton.setX(0);
			getEvalButton.setY(0);

			getPieceToMoveButton.setX(236);
			getPieceToMoveButton.setY(118);

			getBestOpponentResponseButton.setX(236);
			getBestOpponentResponseButton.setY(0);

			resignButton.setX(472);
			resignButton.setY(118);
		}
	};

	updateUI();

	let processFrame = function (input: { gameState: GameState, isLandscapeOrientation: boolean, mouseInput: IMouse, soundOutput: ISoundOutput }): { newGameState: GameState, clickedResignButton: boolean, clickedTooltipType: TooltipType | null } {
		gameState = input.gameState;
		isLandscapeOrientation = input.isLandscapeOrientation;

		updateUI();

		let mouseInput = input.mouseInput;
		let soundOutput = input.soundOutput;

		let isPlayerTurn = gameState.boardState.isPlayerWhite === gameState.boardState.isWhiteTurn
			&& (gameState.boardState.isStockfishTurn === false || gameState.boardState.isStockfishTurn === null)
			&& !gameState.isGameCompleted;

		let clickedTooltipType: TooltipType | null = null;

		if (gameState.boardState.numAskStockfishPower > 0) {
			let result = askStockfishPowerButton.processFrame({ mouseInput });
			let wasClicked = result.wasMainButtonClicked;
			if (wasClicked && isPlayerTurn) {
				soundOutput.playSound(GameSound.Click, 100);
				gameState = processAskStockfishPower({ gameState });
			}

			if (result.wasTooltipButtonClicked && !gameState.isGameCompleted)
				clickedTooltipType = TooltipType.AskStockfish;
		}

		if (gameState.boardState.numGetEvalPower > 0) {
			let result = getEvalButton.processFrame({ mouseInput });
			let wasClicked = result.wasMainButtonClicked;
			if (wasClicked && !gameState.boardState.usedGetEvalPowerThisTurn && isPlayerTurn) {
				soundOutput.playSound(GameSound.Click, 100);
				gameState = processGetEvalPower({ gameState });
			}

			if (result.wasTooltipButtonClicked && !gameState.isGameCompleted)
				clickedTooltipType = TooltipType.GetEval;
		}

		if (gameState.boardState.numGetPieceToMovePower > 0) {
			let result = getPieceToMoveButton.processFrame({ mouseInput });
			let wasClicked = result.wasMainButtonClicked;
			if (wasClicked && !gameState.boardState.usedGetPieceToMovePowerThisTurn && isPlayerTurn) {
				soundOutput.playSound(GameSound.Click, 100);
				gameState = processGetPieceToMovePower({ gameState });
			}

			if (result.wasTooltipButtonClicked && !gameState.isGameCompleted)
				clickedTooltipType = TooltipType.GetPieceToMove;
		}

		if (gameState.boardState.numGetOpponentResponsePower > 0) {
			let result = getBestOpponentResponseButton.processFrame({ mouseInput });
			let wasClicked = result.wasMainButtonClicked;
			if (wasClicked && !gameState.boardState.usedGetOpponentResponsePowerThisTurn && isPlayerTurn) {
				soundOutput.playSound(GameSound.Click, 100);
				gameState = processGetOpponentResponsePower({ gameState });
			}

			if (result.wasTooltipButtonClicked && !gameState.isGameCompleted)
				clickedTooltipType = TooltipType.GetOpponentResponse;
		}

		let clickedResignButton: boolean;

		if (gameState.isGameCompleted)
			clickedResignButton = false;
		else
			clickedResignButton = resignButton.processFrame({ mouseInput }).wasClicked;

		if (clickedResignButton || clickedTooltipType !== null)
			soundOutput.playSound(GameSound.Click, 100);

		return {
			newGameState: gameState,
			clickedResignButton: clickedResignButton,
			clickedTooltipType: clickedTooltipType
		};
	};

	let render = function (displayOutput: IDisplayOutput) {
		if (gameState.boardState.numAskStockfishPower > 0)
			askStockfishPowerButton.render(displayOutput);
		
		if (gameState.boardState.numGetEvalPower > 0)
			getEvalButton.render(displayOutput);

		if (gameState.boardState.numGetPieceToMovePower > 0)
			getPieceToMoveButton.render(displayOutput);

		if (gameState.boardState.numGetOpponentResponsePower > 0)
			getBestOpponentResponseButton.render(displayOutput);

		if (!gameState.isGameCompleted)
			resignButton.render(displayOutput);
	};

	return {
		processFrame,
		render
	};
};

export { getGameFrameButtons };
