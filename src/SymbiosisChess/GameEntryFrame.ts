
import { BrowserLocalStorage } from "../DTLibrary/BrowserLocalStorage.js";
import { BuildType } from "../DTLibrary/BuildType.js";
import { IFrame } from "../DTLibrary/IFrame.js";
import { getCurrentVersion, Version } from "../DTLibrary/VersionInfo.js";
import { getBackground } from "./Background.js";
import { GlobalState } from "./GlobalState.js";
import { getInitialLoadingScreenFrame } from "./InitialLoadingScreenFrame.js";
import { getSaveAndLoadData } from "./SaveAndLoadData.js";
import { migrateAllDataFromOlderVersionsToV1_02IfNeeded } from "./SavedDataMigration_ToV1_02.js";
import { getStockfishWrapper } from "./StockfishWrapper.js";

let getFirstFrame = function ({ buildType, isDesktop, debugMode, browserLocalStorage, stockfishLocation }: { buildType: BuildType, isDesktop: boolean, debugMode: boolean, browserLocalStorage: BrowserLocalStorage, stockfishLocation: string }): IFrame {

	let versionInfo: Version = getCurrentVersion();

	if (versionInfo.version === "1.02") {
		migrateAllDataFromOlderVersionsToV1_02IfNeeded({ browserLocalStorage });
	} else {
		throw new Error("Unrecognized version");
	}

	let globalState: GlobalState = {
		buildType: buildType,
		isDesktop: isDesktop,
		debugMode: debugMode,
		saveAndLoadData: getSaveAndLoadData({ browserLocalStorage: browserLocalStorage }),
		stockfishWrapper: getStockfishWrapper({ stockfishLocation: stockfishLocation }),
		background: getBackground()
	};

	return getInitialLoadingScreenFrame({ globalState: globalState });
};

export { getFirstFrame };
