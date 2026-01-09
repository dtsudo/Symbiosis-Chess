
import { getByteListBuilder, getByteListIterator } from "../DTLibrary/ByteListUtil.js";
import { deserializeGameState, GameState, serializeGameState } from "./GameState.js";
import { getOpponentElo, getOpponentFromOpponentId, getOpponentIdFromOpponent, Opponent } from "./Opponent.js";

type SessionState = {
	hasStarted: boolean,
	highestUnlockedOpponent: Opponent,
	hasDisplayedAskStockfishTooltip: boolean,
	hasDisplayedGetEvalTooltip: boolean,
	hasDisplayedGetPieceToMoveTooltip: boolean,
	hasDisplayedGetOpponentResponseTooltip: boolean,
	hasDisplayedDoublePowerTooltip: boolean,
	hasDisplayedYouWinTooltip: boolean,
	customOpponentElo: number,
	wasPlayerWhiteLastGame: boolean | null,
	gameState: GameState | null
}

let generateInitialSessionState = function (): SessionState {

	return {
		hasStarted: false,
		highestUnlockedOpponent: Opponent.Opponent1,
		hasDisplayedAskStockfishTooltip: false,
		hasDisplayedGetEvalTooltip: false,
		hasDisplayedGetPieceToMoveTooltip: false,
		hasDisplayedGetOpponentResponseTooltip: false,
		hasDisplayedDoublePowerTooltip: false,
		hasDisplayedYouWinTooltip: false,
		customOpponentElo: 2600,
		wasPlayerWhiteLastGame: null,
		gameState: null
	};
};

let clearSessionState = function (sessionState: SessionState): void {
	let newSessionState = generateInitialSessionState();

	sessionState.hasStarted = newSessionState.hasStarted;
	sessionState.highestUnlockedOpponent = newSessionState.highestUnlockedOpponent;
	sessionState.hasDisplayedAskStockfishTooltip = newSessionState.hasDisplayedAskStockfishTooltip;
	sessionState.hasDisplayedGetEvalTooltip = newSessionState.hasDisplayedGetEvalTooltip;
	sessionState.hasDisplayedGetPieceToMoveTooltip = newSessionState.hasDisplayedGetPieceToMoveTooltip;
	sessionState.hasDisplayedGetOpponentResponseTooltip = newSessionState.hasDisplayedGetOpponentResponseTooltip;
	sessionState.hasDisplayedDoublePowerTooltip = newSessionState.hasDisplayedDoublePowerTooltip;
	sessionState.hasDisplayedYouWinTooltip = newSessionState.hasDisplayedYouWinTooltip;
	sessionState.customOpponentElo = newSessionState.customOpponentElo;
	sessionState.wasPlayerWhiteLastGame = newSessionState.wasPlayerWhiteLastGame;
	sessionState.gameState = newSessionState.gameState;
};

let serializeSessionState = function (sessionState: SessionState): number[] {

	let byteListBuilder = getByteListBuilder();

	byteListBuilder.addBool(sessionState.hasStarted);

	byteListBuilder.addInt(getOpponentIdFromOpponent(sessionState.highestUnlockedOpponent));

	byteListBuilder.addBool(sessionState.hasDisplayedAskStockfishTooltip);
	byteListBuilder.addBool(sessionState.hasDisplayedGetEvalTooltip);
	byteListBuilder.addBool(sessionState.hasDisplayedGetPieceToMoveTooltip);
	byteListBuilder.addBool(sessionState.hasDisplayedGetOpponentResponseTooltip);
	byteListBuilder.addBool(sessionState.hasDisplayedDoublePowerTooltip);
	byteListBuilder.addBool(sessionState.hasDisplayedYouWinTooltip);

	byteListBuilder.addInt(sessionState.customOpponentElo);

	byteListBuilder.addNullableBool(sessionState.wasPlayerWhiteLastGame);

	if (sessionState.gameState !== null) {
		byteListBuilder.addBool(true);
		byteListBuilder.addByteList(serializeGameState(sessionState.gameState));
	} else {
		byteListBuilder.addBool(false);
	}

	let returnValue: number[] = byteListBuilder.toByteList();
	return returnValue;
};

let deserializeSessionState = function (serializedSessionState: number[], sessionState: SessionState): void {

	let byteListIterator = getByteListIterator(serializedSessionState);

	sessionState.hasStarted = byteListIterator.popBool();

	sessionState.highestUnlockedOpponent = getOpponentFromOpponentId(byteListIterator.popInt());

	sessionState.hasDisplayedAskStockfishTooltip = byteListIterator.popBool();
	sessionState.hasDisplayedGetEvalTooltip = byteListIterator.popBool();
	sessionState.hasDisplayedGetPieceToMoveTooltip = byteListIterator.popBool();
	sessionState.hasDisplayedGetOpponentResponseTooltip = byteListIterator.popBool();
	sessionState.hasDisplayedDoublePowerTooltip = byteListIterator.popBool();
	sessionState.hasDisplayedYouWinTooltip = byteListIterator.popBool();

	sessionState.customOpponentElo = byteListIterator.popInt();

	sessionState.wasPlayerWhiteLastGame = byteListIterator.popNullableBool();

	let hasGameState = byteListIterator.popBool();
	if (hasGameState) {
		sessionState.gameState = deserializeGameState(byteListIterator.popByteList());
	} else {
		sessionState.gameState = null;
	}

	if (byteListIterator.hasNextByte())
		throw new Error("Invalid serializedSessionState");
};

export { SessionState, generateInitialSessionState, clearSessionState, serializeSessionState, deserializeSessionState };
