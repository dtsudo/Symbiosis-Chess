
import { PreviousMove } from "./PreviousMove.js";
import { BoardPositionInfo, getStockfishHelper, StockfishHelper } from "./StockfishHelper.js";

type StockfishWrapper = {
	getBestMove: (input: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number, stockfishSkillLevel: number | null }) => Promise<string>,
	getBoardPositionInfo: (input: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number }) => BoardPositionInfo,
	quit: () => void
}

let getStockfishWrapper = function ({ stockfishLocation }: { stockfishLocation: string }): StockfishWrapper {

	let stockfishHelperCustomStrength: StockfishHelper = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishSkillLevel: 5 /* arbitrary */ });
	let stockfishHelperMaxStrength: StockfishHelper = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishSkillLevel: null });

	let getBestMove = function ({ previousMoves, timeToThinkInMilliseconds, stockfishSkillLevel }: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number, stockfishSkillLevel: number | null }): Promise<string> {
		if (stockfishSkillLevel === null) {
			if (!stockfishHelperMaxStrength.isIdle()) {
				stockfishHelperMaxStrength.quit();
				stockfishHelperMaxStrength = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishSkillLevel: null });
			}

			return stockfishHelperMaxStrength.getBestMove({ previousMoves, timeToThinkInMilliseconds });
		}

		if (!stockfishHelperCustomStrength.isIdle() || stockfishHelperCustomStrength.getSkillLevel() !== stockfishSkillLevel) {
			stockfishHelperCustomStrength.quit();
			stockfishHelperCustomStrength = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishSkillLevel: stockfishSkillLevel });
		}

		return stockfishHelperCustomStrength.getBestMove({ previousMoves, timeToThinkInMilliseconds });
	};

	let getBoardPositionInfo = function ({ previousMoves, timeToThinkInMilliseconds }: { previousMoves: ReadonlyArray<PreviousMove>, timeToThinkInMilliseconds: number }): BoardPositionInfo {

		if (!stockfishHelperMaxStrength.isIdle()) {
			stockfishHelperMaxStrength.quit();
			stockfishHelperMaxStrength = getStockfishHelper({ stockfishLocation: stockfishLocation, stockfishSkillLevel: null });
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
