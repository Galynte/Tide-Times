import { STATIONS, ZONES } from "../data/catalog.js";

export const DEFAULT_ID = "noaa/8518750";

function findRow(id) {
  if (typeof id !== "string" || !id) return null;
  const key = id + "|";
  let start = 0;
  if (STATIONS.indexOf(key) !== 0) {
    start = STATIONS.indexOf("\n" + key);
    if (start < 0) return null;
    start += 1;
  }
  let end = STATIONS.indexOf("\n", start);
  if (end < 0) end = STATIONS.length;
  return STATIONS.substring(start, end);
}

export function stationById(id) {
  const row = findRow(id) || findRow(DEFAULT_ID);
  const parts = row.split("|");
  return {
    id: parts[0],
    place: parts[1],
    zone: ZONES[Number(parts[2])],
    datum: parts[3],
    offset: Number(parts[4]),
    harmonics: parts[5],
  };
}
