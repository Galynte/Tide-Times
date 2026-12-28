import { CATALOG } from "../data/catalog.js";

export function stations() {
  return CATALOG;
}

export function stationById(id) {
  for (let i = 0; i < CATALOG.length; i++) {
    if (CATALOG[i].id === id) return CATALOG[i];
  }
  return CATALOG[0];
}

export function stationButtonLabel(station) {
  if (station.gauge && station.gauge !== station.place) {
    return station.place + " · " + station.gauge;
  }
  return station.place;
}
