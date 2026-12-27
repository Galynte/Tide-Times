import { closeSync, openAssetsSync, readSync, statAssetsSync, O_RDONLY } from "@zos/fs";
import { NY_EVENTS } from "../data/new-york.js";

function assetName(stationId) {
  return "tides/" + stationId.replace("/", "_") + ".json";
}

function bytesToString(buffer, length) {
  const bytes = new Uint8Array(buffer);
  let text = "";
  for (let i = 0; i < length; i++) {
    text += String.fromCharCode(bytes[i]);
  }
  return text;
}

export function loadStationEvents(stationId) {
  try {
    const path = assetName(stationId);
    const stat = statAssetsSync({ path });
    if (!stat || !stat.size) {
      return stationId === "noaa/8518750" ? NY_EVENTS : [];
    }

    const fd = openAssetsSync({ path, flag: O_RDONLY });
    if (fd < 0) {
      return stationId === "noaa/8518750" ? NY_EVENTS : [];
    }

    const buffer = new ArrayBuffer(stat.size);
    const read = readSync({ fd, buffer });
    closeSync({ fd });
    if (!read) {
      return stationId === "noaa/8518750" ? NY_EVENTS : [];
    }

    const events = JSON.parse(bytesToString(buffer, read));
    if (events && events.length) return events;
  } catch (error) {}

  return stationId === "noaa/8518750" ? NY_EVENTS : [];
}
