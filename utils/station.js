import { STATIONS } from "../data/stations.js";

export function stationById(id) {
  for (let i = 0; i < STATIONS.length; i++) {
    if (STATIONS[i].id === id) return STATIONS[i];
  }
  return STATIONS[0];
}

export function stationButtonLabel(station) {
  if (station.gauge && station.gauge !== station.place) {
    return station.place + " · " + station.gauge;
  }
  return station.place;
}
