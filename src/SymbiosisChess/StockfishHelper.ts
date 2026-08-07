
import { Chess } from "../ChessJs/chess.js";
import { convertMoveLanToMoveInfo, MoveInfo } from "./MoveInfo.js";
import { PreviousMove } from "./PreviousMove.js";

type BoardPositionInfo = {
	positionEvaluation: { centipawns: number | null, checkmate: number | null } | null,
	bestMove: MoveInfo | null,
	bestOpponentResponse: MoveInfo | null
}

type StockfishHelper = {
	getElo: () => number | null,
	getBestMove: (input: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number }) => Promise<string>,
	getBoardPositionInfo: (input: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number }) => BoardPositionInfo,
	quit: () => void,
	isIdle: () => boolean
}

const enum CommandType {
	GetBoardPositionInfo,
	GetBoardPositionInfo_WaitingForStockfish,
	GetBestMove,
	GetBestMove_WaitingForStockfish,
	Quit
}

type Command = {
	commandType: CommandType,
	previousMoves?: ReadonlyArray<PreviousMove>,
	timeToThinkInMilliseconds?: number,
	isWhiteTurn?: boolean,
	bestMoveResolveFunction?: (bestMove: string) => void,
	boardPositionInfo?: BoardPositionInfo
}

const MINIMUM_STOCKFISH_ELO = 1320;
const MAXIMUM_STOCKFISH_ELO = 3190;

let getStockfishHelper = function ({ stockfishLocation, stockfishElo }: { stockfishLocation: string, stockfishElo: number | null }): StockfishHelper {
	let chessEngine = new Worker(stockfishLocation);

	let postMessage = function (str: string) {
		chessEngine.postMessage(str);
	};

	let commands: Command[] = [];

	let getBestMoveFromBestMoveString = function (str: string) {
		str = str.trim();

		if (!str.startsWith("bestmove")) {
			throw new Error("Expected input to start with bestmove: " + str);
		}

		let ponderIndex = str.indexOf("ponder");

		if (ponderIndex >= 0)
			str = str.substring(0, ponderIndex);

		return str.substring(8).trim();
	};

	chessEngine.addEventListener("message", function (e) {
		let message: string = e.data.trim();

		if (message.startsWith("info depth")
				&& message.indexOf("lowerbound") === -1
				&& message.indexOf("upperbound") === -1
				&& (message.indexOf("cp") >= 0 || message.indexOf("mate") >= 0)) {
			if (commands.length === 0)
				throw new Error("Expected commands to not be empty");

			let commandType = commands[0]!.commandType;

			if (commandType !== CommandType.GetBestMove_WaitingForStockfish && commandType !== CommandType.GetBoardPositionInfo_WaitingForStockfish)
				throw new Error("Expected commands[0] to be GetBestMove_WaitingForStockfish or GetBoardPositionInfo_WaitingForStockfish");

			if (commandType === CommandType.GetBoardPositionInfo_WaitingForStockfish) {
				let centipawnIndex = message.indexOf("cp");
				let nodesIndex = message.indexOf("nodes");

				if (centipawnIndex >= 0) {
					commands[0]!.boardPositionInfo!.positionEvaluation = {
						centipawns: parseInt(message.substring(centipawnIndex + 2, nodesIndex).trim(), 10) * (commands[0]!.isWhiteTurn! ? 1 : -1),
						checkmate: null
					};
				} else {
					let mateIndex = message.indexOf("mate");
					commands[0]!.boardPositionInfo!.positionEvaluation = {
						centipawns: null,
						checkmate: parseInt(message.substring(mateIndex + 4, nodesIndex).trim(), 10) * (commands[0]!.isWhiteTurn! ? 1 : -1)
					};
				}

				let pvIndex = message.indexOf(" pv ");
				let principalVariation = message.substring(pvIndex + 3).trim().split(" ");

				let chess = new Chess();
				for (let previousMove of commands[0]!.previousMoves!)
					chess.move(previousMove.moveSan);
				chess.move(principalVariation[0]!);

				if (chess.isGameOver() || principalVariation.length >= 2) {
					commands[0]!.boardPositionInfo!.bestMove = convertMoveLanToMoveInfo({ moveLan: principalVariation[0]!, isWhiteTurn: commands[0]!.isWhiteTurn! });
					if (principalVariation.length >= 2) {
						commands[0]!.boardPositionInfo!.bestOpponentResponse = convertMoveLanToMoveInfo({ moveLan: principalVariation[1]!, isWhiteTurn: !commands[0]!.isWhiteTurn! });
					} else {
						commands[0]!.boardPositionInfo!.bestOpponentResponse = null;
					}
				}
			}
		}

		if (message.startsWith("bestmove")) {
			if (commands.length === 0)
				throw new Error("Expected commands to not be empty");

			let commandType = commands[0]!.commandType;

			if (commandType !== CommandType.GetBestMove_WaitingForStockfish && commandType !== CommandType.GetBoardPositionInfo_WaitingForStockfish)
				throw new Error("Expected commands[0] to be GetBestMove_WaitingForStockfish or GetBoardPositionInfo_WaitingForStockfish");

			if (commandType === CommandType.GetBestMove_WaitingForStockfish) {
				let chessEngineBestMove = getBestMoveFromBestMoveString(message);
				(commands[0]!.bestMoveResolveFunction!)(chessEngineBestMove);
			}

			commands.shift();
			setTimeout(processCommands, 0);
		}
	});

	postMessage("uci");
	if (stockfishElo !== null) {
		if (stockfishElo < MINIMUM_STOCKFISH_ELO || stockfishElo > MAXIMUM_STOCKFISH_ELO)
			throw new Error("Invalid stockfishElo");

		postMessage("setoption name UCI_LimitStrength value true");
		postMessage("setoption name UCI_Elo value " + stockfishElo);
	}
	postMessage("isready");

	let processCommands = function () {
		if (commands.length === 0)
			return;

		if (commands[0]!.commandType === CommandType.GetBestMove_WaitingForStockfish || commands[0]!.commandType === CommandType.GetBoardPositionInfo_WaitingForStockfish)
			return;

		let command = commands.shift()!;

		if (command.commandType === CommandType.GetBestMove) {
			commands.unshift({ commandType: CommandType.GetBestMove_WaitingForStockfish, bestMoveResolveFunction: command.bestMoveResolveFunction });
			postMessage("ucinewgame");
			if (command.previousMoves!.length > 0)
				postMessage("position startpos moves " + command.previousMoves!.map(previousMove => previousMove.moveLan).join(" "));
			else
				postMessage("position startpos");
			postMessage("go movetime " + command.timeToThinkInMilliseconds!);
			return;
		}

		if (command.commandType === CommandType.GetBoardPositionInfo) {
			commands.unshift({ commandType: CommandType.GetBoardPositionInfo_WaitingForStockfish, boardPositionInfo: command.boardPositionInfo, previousMoves: command.previousMoves!, isWhiteTurn: command.previousMoves!.length % 2 === 0 });
			postMessage("ucinewgame");
			if (command.previousMoves!.length > 0)
				postMessage("position startpos moves " + command.previousMoves!.map(previousMove => previousMove.moveLan).join(" "));
			else
				postMessage("position startpos");
			postMessage("go movetime " + command.timeToThinkInMilliseconds!);
			return;
		}

		if (command.commandType === CommandType.Quit) {
			postMessage("quit");
			setTimeout(function () {
				chessEngine.terminate();
			}, 10000 /* arbitrary */);
			return;
		}

		throw new Error("Unexpected command");
	};

	let getBoardPositionInfo = function ({ previousMoves, timeToThinkInMilliseconds }: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number }): BoardPositionInfo {

		let boardPositionInfo = {
			positionEvaluation: null,
			bestMove: null,
			bestOpponentResponse: null
		};

		commands.push({ commandType: CommandType.GetBoardPositionInfo, previousMoves: [...previousMoves], timeToThinkInMilliseconds: timeToThinkInMilliseconds, boardPositionInfo: boardPositionInfo });
		setTimeout(processCommands, 0);
		return boardPositionInfo;
	};

	let getBestMove = function ({ previousMoves, timeToThinkInMilliseconds }: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number }) {
		return new Promise((resolve: (str: string) => void, reject) => {
			commands.push({ commandType: CommandType.GetBestMove, previousMoves: [...previousMoves], timeToThinkInMilliseconds: timeToThinkInMilliseconds, bestMoveResolveFunction: resolve });
			setTimeout(processCommands, 0);
		});
	};

	let isIdle = function () {
		return commands.length === 0;
	};

	let quit = function () {
		commands.push({ commandType: CommandType.Quit });
		setTimeout(processCommands, 0);
	};

	return {
		getElo: function () { return stockfishElo; },
		getBestMove,
		getBoardPositionInfo,
		quit,
		isIdle
	};
};

export { StockfishHelper, getStockfishHelper, BoardPositionInfo, MINIMUM_STOCKFISH_ELO, MAXIMUM_STOCKFISH_ELO };
