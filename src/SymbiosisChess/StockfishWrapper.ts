
import { PreviousMove } from "./PreviousMove.js";
import { BoardPositionInfo, getStockfishHelper, MINIMUM_STOCKFISH_ELO, StockfishHelper } from "./StockfishHelper.js";

type StockfishWrapper = {
	getBestMove: (input: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number, stockfishElo: number | null }) => Promise<string>,
	getBoardPositionInfo: (input: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number }) => BoardPositionInfo,
	quit: () => void
}

let getStockfishWrapper = function ({ stockfishLocation }: { stockfishLocation: string }): StockfishWrapper {

	let stockfishHelperCustomStrength: StockfishHelper = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishElo: MINIMUM_STOCKFISH_ELO /* arbitrary */ });
	let stockfishHelperMaxStrength: StockfishHelper = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishElo: null });

	let getBestMove = function ({ previousMoves, timeToThinkInMilliseconds, stockfishElo }: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number, stockfishElo: number | null }): Promise<string> {
		if (stockfishElo === null) {
			if (!stockfishHelperMaxStrength.isIdle()) {
				stockfishHelperMaxStrength.quit();
				stockfishHelperMaxStrength = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishElo: null });
			}

			return stockfishHelperMaxStrength.getBestMove({ previousMoves, timeToThinkInMilliseconds });
		}

		if (!stockfishHelperCustomStrength.isIdle() || stockfishHelperCustomStrength.getElo() !== stockfishElo) {
			stockfishHelperCustomStrength.quit();
			stockfishHelperCustomStrength = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishElo: stockfishElo });
		}

		return stockfishHelperCustomStrength.getBestMove({ previousMoves, timeToThinkInMilliseconds });
	};

	let getBoardPositionInfo = function ({ previousMoves, timeToThinkInMilliseconds }: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number }): BoardPositionInfo {

		if (!stockfishHelperMaxStrength.isIdle()) {
			stockfishHelperMaxStrength.quit();
			stockfishHelperMaxStrength = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishElo: null });
		}

		return stockfishHelperMaxStrength.getBoardPositionInfo({ previousMoves: previousMoves, timeToThinkInMilliseconds: timeToThinkInMilliseconds });
	};

	let quit = function (): void {
		stockfishHelperCustomStrength.quit();
		stockfishHelperMaxStrength.quit();
	};

	return {
		getBestMove,
		getBoardPositionInfo,
		quit
	};
};

export { StockfishWrapper, getStockfishWrapper };
