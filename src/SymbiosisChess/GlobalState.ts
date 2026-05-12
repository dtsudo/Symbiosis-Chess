
import { BuildType } from "../DTLibrary/BuildType.js";
import { Background } from "./Background.js";
import { SaveAndLoadData } from "./SaveAndLoadData.js";
import { StockfishWrapper } from "./StockfishWrapper.js";

type GlobalState = {
	buildType: BuildType,
	isDesktop: boolean,
	debugMode: boolean,
	saveAndLoadData: SaveAndLoadData,
	stockfishWrapper: StockfishWrapper,
	background: Background
}

export { GlobalState };
