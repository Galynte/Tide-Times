import { closeSync, openAssetsSync, readSync, statAssetsSync, O_RDONLY } from "@zos/fs";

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
  const path = assetName(stationId);
  const stat = statAssetsSync({ path });
  if (!stat || !stat.size) return [];

  const fd = openAssetsSync({ path, flag: O_RDONLY });
  if (fd < 0) return [];

  const buffer = new ArrayBuffer(stat.size);
  const read = readSync({ fd, buffer });
  closeSync({ fd });
  if (!read) return [];

  return JSON.parse(bytesToString(buffer, read));
}
