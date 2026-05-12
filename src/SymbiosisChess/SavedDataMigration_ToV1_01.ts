
import { BrowserLocalStorage } from "../DTLibrary/BrowserLocalStorage.js";
import { fetchData, persistData } from "../DTLibrary/FileIO.js";
import { getVersionHistory, Version } from "../DTLibrary/VersionInfo.js";
import { FILE_ID_FOR_SOUND_AND_MUSIC_VOLUME } from "./GlobalConstants.js";

let migrateSessionStateDataFromOlderVersionsToV1_01IfNeeded = function ({ browserLocalStorage }: { browserLocalStorage: BrowserLocalStorage }) {
	// v1.00 didn't store any session state data
};

let migrateSoundAndMusicVolumeDataFromOlderVersionsToV1_01IfNeeded = function ({ browserLocalStorage }: { browserLocalStorage: BrowserLocalStorage }) {
	let versionInfo: Version[] = getVersionHistory();
	let version1_00: Version = versionInfo.find(x => x.version === "1.00")!;
	let version1_01: Version = versionInfo.find(x => x.version === "1.01")!;

	let fileId: number = FILE_ID_FOR_SOUND_AND_MUSIC_VOLUME;

	let v1_01Data: number[] | null = fetchData({ fileId, version: version1_01, browserLocalStorage });

	if (v1_01Data !== null)
		return;

	let v1_00Data: number[] | null = fetchData({ fileId, version: version1_00, browserLocalStorage });

	if (v1_00Data === null)
		return;

	persistData({ fileId, version: version1_01, byteList: v1_00Data, browserLocalStorage });
};

let migrateAllDataFromOlderVersionsToV1_01IfNeeded = function ({ browserLocalStorage }: { browserLocalStorage: BrowserLocalStorage }) {
	migrateSessionStateDataFromOlderVersionsToV1_01IfNeeded({ browserLocalStorage });
	migrateSoundAndMusicVolumeDataFromOlderVersionsToV1_01IfNeeded({ browserLocalStorage });
};

export { migrateAllDataFromOlderVersionsToV1_01IfNeeded, migrateSoundAndMusicVolumeDataFromOlderVersionsToV1_01IfNeeded };
