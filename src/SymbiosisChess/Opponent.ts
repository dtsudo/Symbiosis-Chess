
import { MINIMUM_STOCKFISH_ELO } from "./StockfishHelper.js";

const enum Opponent {
	Opponent1,
	Opponent2,
	Opponent3,
	Opponent4,
	Opponent5,
	OpponentCustom
}

let getOpponentIdFromOpponent = function (opponent: Opponent): number {
	switch (opponent) {
		case Opponent.Opponent1: return 1;
		case Opponent.Opponent2: return 2;
		case Opponent.Opponent3: return 3;
		case Opponent.Opponent4: return 4;
		case Opponent.Opponent5: return 5;
		case Opponent.OpponentCustom: return 6;
	}
};

let getOpponentFromOpponentId = function (opponentId: number): Opponent {
	switch (opponentId) {
		case 1: return Opponent.Opponent1;
		case 2: return Opponent.Opponent2;
		case 3: return Opponent.Opponent3;
		case 4: return Opponent.Opponent4;
		case 5: return Opponent.Opponent5;
		case 6: return Opponent.OpponentCustom;
		default: throw new Error("Unrecognized opponentId");
	}
};

let getOpponentElo = function (opponent: Opponent): number {
	switch (opponent) {
		case Opponent.Opponent1: return 1320;
		case Opponent.Opponent2: return 1594;
		case Opponent.Opponent3: return 1858;
		case Opponent.Opponent4: return 2124;
		case Opponent.Opponent5: return 2383;
		case Opponent.OpponentCustom: throw new Error("Invalid opponent");
	}
};

export { Opponent, getOpponentElo, getOpponentIdFromOpponent, getOpponentFromOpponentId };
