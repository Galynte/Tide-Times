import { CATALOG } from "../data/catalog.js";

export function stations() {
  return CATALOG;
}

const DEFAULT_ID = "noaa/8518750";

function findStation(id) {
  for (let i = 0; i < CATALOG.length; i++) {
    if (CATALOG[i].id === id) return CATALOG[i];
  }
  return null;
}

export function stationById(id) {
  return findStation(id) || findStation(DEFAULT_ID) || CATALOG[0];
}

export function stationButtonLabel(station) {
  if (station.gauge && station.gauge !== station.place) {
    return station.place + " · " + station.gauge;
  }
  return station.place;
}
