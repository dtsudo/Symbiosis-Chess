
import { BrowserLocalStorage } from "../DTLibrary/BrowserLocalStorage.js";
import { BuildType } from "../DTLibrary/BuildType.js";
import { IFrame } from "../DTLibrary/IFrame.js";
import { getCurrentVersion, Version } from "../DTLibrary/VersionInfo.js";
import { GlobalState } from "./GlobalState.js";
import { getInitialLoadingScreenFrame } from "./InitialLoadingScreenFrame.js";
import { getSaveAndLoadData } from "./SaveAndLoadData.js";
import { migrateAllDataFromOlderVersionsToV1_01IfNeeded } from "./SavedDataMigration_ToV1_01.js";
import { getStockfishWrapper } from "./StockfishWrapper.js";

let getFirstFrame = function ({ buildType, isDesktop, debugMode, browserLocalStorage, stockfishLocation }: { buildType: BuildType, isDesktop: boolean, debugMode: boolean, browserLocalStorage: BrowserLocalStorage, stockfishLocation: string }): IFrame {

	let versionInfo: Version = getCurrentVersion();

	if (versionInfo.version === "1.01") {
		migrateAllDataFromOlderVersionsToV1_01IfNeeded({ browserLocalStorage });
	} else {
		throw new Error("Unrecognized version");
	}

	let globalState: GlobalState = {
		buildType: buildType,
		isDesktop: isDesktop,
		debugMode: debugMode,
		saveAndLoadData: getSaveAndLoadData({ browserLocalStorage: browserLocalStorage }),
		stockfishWrapper: getStockfishWrapper({ stockfishLocation: stockfishLocation })
	};

	return getInitialLoadingScreenFrame({ globalState: globalState });
};

export { getFirstFrame };
