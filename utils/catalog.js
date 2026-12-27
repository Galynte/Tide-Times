import { LocalStorage } from "@zos/storage";
import { STATIONS, ZONES, VALID_FROM, VALID_TO } from "../data/stations";

const storage = new LocalStorage();

export function stations() {
  return STATIONS;
}

export function stationById(id) {
  for (let i = 0; i < STATIONS.length; i++) {
    if (STATIONS[i].id === id) return STATIONS[i];
  }
  return STATIONS[0];
}

export function selectedStation() {
  const id = storage.getItem("stationId", STATIONS[0].id);
  return stationById(id);
}

export function setSelectedStation(id) {
  storage.setItem("stationId", id);
}

export function units() {
  return storage.getItem("units", "m") === "ft" ? "ft" : "m";
}

export function toggleUnits() {
  const next = units() === "m" ? "ft" : "m";
  storage.setItem("units", next);
  return next;
}

export function stationLabel(station) {
  if (station.gauge && station.gauge !== station.place) {
    return station.place + " · " + station.gauge;
  }
  return station.place;
}

export function tableBounds() {
  return { from: VALID_FROM, to: VALID_TO, zones: ZONES };
}
