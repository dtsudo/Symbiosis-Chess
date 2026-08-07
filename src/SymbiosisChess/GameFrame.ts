
import { black, DTColor, white } from "../DTLibrary/DTColor.js";
import { GameFont } from "../DTLibrary/GameFont.js";
import { STANDARD_BACKGROUND_COLOR } from "./GlobalConstants.js";
import { IFrame, getNextFrame } from "../DTLibrary/IFrame.js";
import { GlobalState } from "./GlobalState.js";
import { SessionState } from "./SessionState.js";
import { IDisplayOutput, IDisplayProcessing } from "../DTLibrary/IDisplay.js";
import { IMusicOutput } from "../DTLibrary/IMusicOutput.js";
import { ISoundOutput } from "../DTLibrary/ISoundOutput.js";
import { Key } from "../DTLibrary/IKeyboard.js";
import { GameSound } from "../DTLibrary/GameSound.js";
import { getTitleScreenFrame } from "./TitleScreenFrame.js";
import { getChessboardUI } from "./ChessboardUI.js";
import { processMove } from "./GameState.js";
import { MoveInfo } from "./MoveInfo.js";
import { BoardPositionInfo } from "./StockfishHelper.js";
import { getMoveHistoryDisplay } from "./MoveHistoryDisplay.js";
import { getTranslatedDisplayOutput } from "../DTLibrary/TranslatedDisplayOutput.js";
import { getTranslatedMouse } from "../DTLibrary/TranslatedMouse.js";
import { getPausedGameFrame } from "./PausedGameFrame.js";
import { getResignConfirmationFrame } from "./ResignConfirmationFrame.js";
import { GameCompletedPanel, getGameCompletedPanel } from "./GameCompletedPanel.js";
import { getOpponentAI } from "./OpponentAI.js";
import { getAllyAI } from "./AllyAI.js";
import { getPowerTextDisplay } from "./PowerTextDisplay.js";
import { getGameFrameButtons } from "./GameFrameButtons.js";
import { IMouse } from "../DTLibrary/IMouse.js";
import { Chess } from "../ChessJs/chess.js";
import { Opponent } from "./Opponent.js";
import { getTooltipFrame } from "./TooltipFrame.js";
import { getChessboardAvatars } from "./ChessboardAvatars.js";
import { GameImage } from "../DTLibrary/GameImage.js";
import { IOffscreenCanvasImage } from "../DTLibrary/IOffscreenCanvasImage.js";

let getCustomMouse = function ({ x, y }: { x: number, y: number }): IMouse {
	return {
		isLeftMouseButtonPressed: function () { return false; },
		isRightMouseButtonPressed: function () { return false; },
		getX: function () { return x; },
		getY: function () { return y; }
	};
};

let getGameFrame = function ({ globalState, sessionState, soundOutput, musicOutput, displayProcessing }: { globalState: GlobalState, sessionState: SessionState, soundOutput: ISoundOutput, musicOutput: IMusicOutput, displayProcessing: IDisplayProcessing }): IFrame {

	let CHESSBOARD_UI_WIDTH_IN_PIXELS = 552;
	
	let chessboardAvatars = getChessboardAvatars({ gameState: sessionState.gameState!, displayProcessing });
	let shouldRenderChessboardAvatars = false;
	let chessboardAvatars_xOffset = 0;
	let chessboardAvatars_yOffset = 0;
	
	let chessboardUI = getChessboardUI({ boardState: sessionState.gameState!.boardState, widthInPixels: CHESSBOARD_UI_WIDTH_IN_PIXELS });
	let chessboardUIOffscreenCanvas: IOffscreenCanvasImage | null = null;
	
	let gameFrameButtons = getGameFrameButtons({ globalState: globalState, gameState: sessionState.gameState!, isLandscapeOrientation: displayProcessing.isLandscapeOrientation(), displayProcessing });

	let opponentAI = getOpponentAI({ globalState });
	let allyAI = getAllyAI({ globalState });

	let boardPositionInfoResults: { [numPreviousMoves: number]: BoardPositionInfo } = {};

	let moveHistoryDisplay = getMoveHistoryDisplay();

	let gameCompletedPanel: GameCompletedPanel | null = null;

	let chessboardUI_xOffset = 0;
	let chessboardUI_yOffset = 0;

	let gameFrameButtons_xOffset = 0;
	let gameFrameButtons_yOffset = 0;

	let moveHistory_xOffset = 0;
	let moveHistory_yOffset = 0;

	let powerTextDisplay_xOffset = 0;
	let powerTextDisplay_yOffset = 0;

	let updateUI = function (displayProcessing: IDisplayProcessing) {
		let canvasWidth = displayProcessing.getCanvasWidth();
		let canvasHeight = displayProcessing.getCanvasHeight();

		if (displayProcessing.isLandscapeOrientation()) {
			shouldRenderChessboardAvatars = canvasWidth >= 1200;
			
			chessboardUI_xOffset = shouldRenderChessboardAvatars
				? (104 + Math.floor((canvasWidth - 1000) / 2)) 
				: (54 + Math.floor((canvasWidth - 1000) / 2));
			chessboardUI_yOffset = canvasHeight - 39 - CHESSBOARD_UI_WIDTH_IN_PIXELS;
			
			gameFrameButtons_xOffset = chessboardUI_xOffset + CHESSBOARD_UI_WIDTH_IN_PIXELS + 20;
			gameFrameButtons_yOffset = chessboardUI_yOffset;

			moveHistory_xOffset = chessboardUI_xOffset + CHESSBOARD_UI_WIDTH_IN_PIXELS + 240;
			moveHistory_yOffset = canvasHeight - 39 - 500;

			powerTextDisplay_xOffset = chessboardUI_xOffset + 2;
			powerTextDisplay_yOffset = chessboardUI_yOffset - 10;

			chessboardAvatars_xOffset = chessboardUI_xOffset - 100;
			chessboardAvatars_yOffset = chessboardUI_yOffset;
		} else {
			shouldRenderChessboardAvatars = false;
			
			chessboardUI_xOffset = 14;
			chessboardUI_yOffset = canvasHeight - 10 - CHESSBOARD_UI_WIDTH_IN_PIXELS;

			gameFrameButtons_xOffset = 14;
			gameFrameButtons_yOffset = chessboardUI_yOffset - 278;

			moveHistory_xOffset = chessboardUI_xOffset + CHESSBOARD_UI_WIDTH_IN_PIXELS + 20;
			moveHistory_yOffset = canvasHeight - 10 - 500;

			powerTextDisplay_xOffset = chessboardUI_xOffset + 2;
			powerTextDisplay_yOffset = chessboardUI_yOffset - 10;

			chessboardAvatars_xOffset = 0;
			chessboardAvatars_yOffset = 0;
		}
	};

	updateUI(displayProcessing);

	let getNextFrame: getNextFrame = function ({ keyboardInput, mouseInput, previousKeyboardInput, previousMouseInput, displayProcessing, soundOutput, musicOutput, thisFrame, elapsedMicrosThisFrame }) {

		updateUI(displayProcessing);
		
		chessboardAvatars.processFrame({ gameState: sessionState.gameState!, elapsedMicrosThisFrame });

		if (sessionState.gameState!.isGameCompleted && gameCompletedPanel === null) {
			gameCompletedPanel = getGameCompletedPanel({ globalState, gameState: sessionState.gameState!, displayProcessing });

			let chess = new Chess();
			for (let previousMove of sessionState.gameState!.previousMoves)
				chess.move(previousMove.moveSan);

			if (chess.isCheckmate() && (sessionState.gameState!.boardState.isPlayerWhite !== sessionState.gameState!.boardState.isWhiteTurn)) {
				let newHighestUnlockedOpponent: Opponent;
				switch (sessionState.highestUnlockedOpponent) {
					case Opponent.Opponent1:
						newHighestUnlockedOpponent = sessionState.gameState!.opponent === Opponent.Opponent1
							? Opponent.Opponent2
							: sessionState.highestUnlockedOpponent;
						break;
					case Opponent.Opponent2:
						newHighestUnlockedOpponent = sessionState.gameState!.opponent === Opponent.Opponent2
							? Opponent.Opponent3
							: sessionState.highestUnlockedOpponent;
						break;
					case Opponent.Opponent3:
						newHighestUnlockedOpponent = sessionState.gameState!.opponent === Opponent.Opponent3
							? Opponent.Opponent4
							: sessionState.highestUnlockedOpponent;
						break;
					case Opponent.Opponent4:
						newHighestUnlockedOpponent = sessionState.gameState!.opponent === Opponent.Opponent4
							? Opponent.Opponent5
							: sessionState.highestUnlockedOpponent;
						break;
					case Opponent.Opponent5:
						newHighestUnlockedOpponent = sessionState.gameState!.opponent === Opponent.Opponent5
							? Opponent.OpponentCustom
							: sessionState.highestUnlockedOpponent;
						break;
					case Opponent.OpponentCustom:
						newHighestUnlockedOpponent = sessionState.highestUnlockedOpponent;
						break;
				}

				sessionState.highestUnlockedOpponent = newHighestUnlockedOpponent;
				globalState.saveAndLoadData.saveSessionState({ sessionState });
			}
		}

		let gameCompletedPanelResult = null;

		if (gameCompletedPanel !== null) {
			gameCompletedPanelResult = gameCompletedPanel.processFrame({ mouseInput, previousMouseInput, displayProcessing, elapsedMicrosThisFrame });

			if (gameCompletedPanelResult.wasButtonClicked) {
				soundOutput.playSound(GameSound.Click, 100);
				sessionState.gameState = null;
				globalState.saveAndLoadData.saveSessionState({ sessionState });
				return getTitleScreenFrame({ globalState, sessionState, soundOutput, musicOutput, displayProcessing });
			}
		}

		if (sessionState.gameState!.boardState.usedGetEvalPowerThisTurn
				|| sessionState.gameState!.boardState.usedGetPieceToMovePowerThisTurn
				|| sessionState.gameState!.boardState.usedGetOpponentResponsePowerThisTurn) {

			let numPreviousMoves = sessionState.gameState!.previousMoves.length;
			if (!boardPositionInfoResults[numPreviousMoves]) {
				boardPositionInfoResults[numPreviousMoves] = globalState.stockfishWrapper.getBoardPositionInfo({ previousMoves: sessionState.gameState!.previousMoves, timeToThinkInMilliseconds: 5000 });
			}
		}

		let opponentMoveInfo: MoveInfo | null = opponentAI.processFrame({ gameState: sessionState.gameState!, elapsedMicrosThisFrame }).moveInfo;

		if (opponentMoveInfo !== null) {
			soundOutput.playSound(GameSound.Click, 100);
			sessionState.gameState = processMove({ gameState: sessionState.gameState!, moveInfo: opponentMoveInfo, boardPositionInfo: null });
			globalState.saveAndLoadData.saveSessionState({ sessionState });
		}

		let allyMoveInfo: MoveInfo | null = allyAI.processFrame({
				gameState: sessionState.gameState!,
				boardPositionInfo: boardPositionInfoResults[sessionState.gameState!.previousMoves.length] ?? null,
				elapsedMicrosThisFrame: elapsedMicrosThisFrame
			}).moveInfo;

		if (allyMoveInfo !== null) {
			soundOutput.playSound(GameSound.Click, 100);
			sessionState.gameState = processMove({ gameState: sessionState.gameState!, moveInfo: allyMoveInfo, boardPositionInfo: boardPositionInfoResults[sessionState.gameState!.previousMoves.length] ?? null });
			globalState.saveAndLoadData.saveSessionState({ sessionState });
		}

		if (keyboardInput.isPressed(Key.Esc) && !previousKeyboardInput.isPressed(Key.Esc) && !sessionState.gameState!.isGameCompleted) {
			soundOutput.playSound(GameSound.Click, 100);
			return getPausedGameFrame({ globalState, sessionState, soundOutput, musicOutput, displayProcessing, underlyingFrame: thisFrame });
		}

		chessboardUI.updateBoardState({ boardState: sessionState.gameState!.boardState });
		let playerMoveInfo: MoveInfo | null = chessboardUI.processFrame({
			mouseInput:
				gameCompletedPanelResult !== null && gameCompletedPanelResult.isHoverOverPanel
					? getCustomMouse({ x: -5, y: -5 })
					: getTranslatedMouse(mouseInput, chessboardUI_xOffset, chessboardUI_yOffset),
			previousMouseInput: getTranslatedMouse(previousMouseInput, chessboardUI_xOffset, chessboardUI_yOffset),
			displayProcessing,
			soundOutput
		});

		if (playerMoveInfo !== null) {
			soundOutput.playSound(GameSound.Click, 100);
			sessionState.gameState = processMove({ gameState: sessionState.gameState!, moveInfo: playerMoveInfo, boardPositionInfo: boardPositionInfoResults[sessionState.gameState!.previousMoves.length] ?? null });
			globalState.saveAndLoadData.saveSessionState({ sessionState });
		}

		let gameFrameButtonsResult = gameFrameButtons.processFrame({
			gameState: sessionState.gameState!,
			isLandscapeOrientation: displayProcessing.isLandscapeOrientation(),
			mouseInput:
				gameCompletedPanelResult !== null && gameCompletedPanelResult.isHoverOverPanel
					? getCustomMouse({ x: -5, y: -5 })
					: getTranslatedMouse(mouseInput, gameFrameButtons_xOffset, gameFrameButtons_yOffset),
			soundOutput: soundOutput
		});

		if (sessionState.gameState === gameFrameButtonsResult.newGameState) {
			sessionState.gameState = gameFrameButtonsResult.newGameState;
		} else {
			sessionState.gameState = gameFrameButtonsResult.newGameState;
			globalState.saveAndLoadData.saveSessionState({ sessionState });
		}

		moveHistoryDisplay.setPreviousMoves({ previousMoves: sessionState.gameState.previousMoves });
		let moveHistoryDisplayResult = moveHistoryDisplay.processFrame({
			mouseInput:
				gameCompletedPanelResult !== null && gameCompletedPanelResult.isHoverOverPanel
					? getCustomMouse({ x: -5, y: -5 })
					: getTranslatedMouse(mouseInput, moveHistory_xOffset, moveHistory_yOffset),
			isDesktop: globalState.isDesktop
		});

		if (moveHistoryDisplayResult.selectedBoardState !== null)
			chessboardUI.updateBoardState({ boardState: moveHistoryDisplayResult.selectedBoardState });
		else
			chessboardUI.updateBoardState({ boardState: sessionState.gameState.boardState });

		if (chessboardUIOffscreenCanvas === null)
			chessboardUIOffscreenCanvas = displayProcessing.getOffscreenCanvasImage({ width: CHESSBOARD_UI_WIDTH_IN_PIXELS + 20, height: CHESSBOARD_UI_WIDTH_IN_PIXELS + 20 });
		
		chessboardUIOffscreenCanvas.clearCanvas();
		
		chessboardUI.render({
			drawRectangle: function (x: number, y: number, width: number, height: number, color: DTColor, fill: boolean) {
				if (chessboardUIOffscreenCanvas !== null)
					chessboardUIOffscreenCanvas.drawRectangle(x + 10, y + 10, width, height, color, fill);
			},
			drawText: function (x: number, y: number, text: string, font: GameFont, fontSize: number, color: DTColor) {
				if (chessboardUIOffscreenCanvas !== null)
					chessboardUIOffscreenCanvas.drawText(x + 10, y + 10, text, font, fontSize, color);
			},
			drawImageRotatedClockwise: function (
					image: GameImage,
					imageX: number,
					imageY: number,
					imageWidth: number,
					imageHeight: number,
					x: number,
					y: number,
					degreesScaled: number,
					scalingFactorScaled: number,
					additionalOptions: { alphaTimes100?: number } | null) {
				if (chessboardUIOffscreenCanvas !== null)
					chessboardUIOffscreenCanvas.drawImageRotatedClockwise(
						image,
						imageX,
						imageY,
						imageWidth,
						imageHeight,
						x + 10,
						y + 10,
						degreesScaled,
						scalingFactorScaled,
						additionalOptions);
			}
		});
		
		if (gameFrameButtonsResult.clickedResignButton) {
			return getResignConfirmationFrame({ globalState, sessionState, displayProcessing, underlyingFrame: thisFrame });
		}

		if (gameFrameButtonsResult.clickedTooltipType !== null) {
			return getTooltipFrame({
				tooltipType: gameFrameButtonsResult.clickedTooltipType,
				isStartOfGame: false,
				gameFrame: thisFrame,
				globalState,
				sessionState,
				soundOutput,
				musicOutput,
				displayProcessing
			});
		}

		return thisFrame;
	};

	let render = function (displayOutput: IDisplayOutput) {
		displayOutput.drawRectangle(0, 0, displayOutput.getCanvasWidth(), displayOutput.getCanvasHeight(), STANDARD_BACKGROUND_COLOR, true);

		if (shouldRenderChessboardAvatars)
			chessboardAvatars.render(getTranslatedDisplayOutput(displayOutput, chessboardAvatars_xOffset, chessboardAvatars_yOffset));

		if (chessboardUIOffscreenCanvas !== null)
			displayOutput.drawOffscreenCanvasImageRotatedClockwise(
				chessboardUIOffscreenCanvas,
				0,
				0,
				chessboardUIOffscreenCanvas.getWidth(),
				chessboardUIOffscreenCanvas.getHeight(),
				chessboardUI_xOffset - 10,
				chessboardUI_yOffset - 10,
				0,
				128,
				null);
		else
			chessboardUI.render(getTranslatedDisplayOutput(displayOutput, chessboardUI_xOffset, chessboardUI_yOffset));

		gameFrameButtons.render(getTranslatedDisplayOutput(displayOutput, gameFrameButtons_xOffset, gameFrameButtons_yOffset));

		moveHistoryDisplay.render(getTranslatedDisplayOutput(displayOutput, moveHistory_xOffset, moveHistory_yOffset));

		let numPreviousMoves = sessionState.gameState!.previousMoves.length;
		displayOutput.drawText(
			powerTextDisplay_xOffset,
			powerTextDisplay_yOffset,
			getPowerTextDisplay({ boardState: sessionState.gameState!.boardState, boardPositionInfo: boardPositionInfoResults[numPreviousMoves] ?? null }),
			GameFont.Roboto,
			22,
			black);

		if (gameCompletedPanel !== null)
			gameCompletedPanel.render(displayOutput);
	};

	return {
		getNextFrame,
		render,
		getClickUrl: null,
		getCompletedAchievements: null
	};
};

export { getGameFrame };
