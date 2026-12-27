import { readFileSync, writeFileSync } from "@zos/fs";
import { STATIONS, ZONES, VALID_FROM, VALID_TO } from "../data/stations";

const SETTINGS_PATH = "tide-settings.json";

function readSettings() {
  try {
    const text = readFileSync({
      path: SETTINGS_PATH,
      options: { encoding: "utf8" },
    });
    if (typeof text === "string" && text) return JSON.parse(text);
  } catch (error) {}
  return {};
}

function writeSettings(settings) {
  try {
    writeFileSync({
      path: SETTINGS_PATH,
      data: JSON.stringify(settings),
      options: { encoding: "utf8" },
    });
  } catch (error) {}
}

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
  const settings = readSettings();
  return stationById(settings.stationId || STATIONS[0].id);
}

export function setSelectedStation(id) {
  const settings = readSettings();
  settings.stationId = id;
  writeSettings(settings);
}

export function units() {
  return readSettings().units === "ft" ? "ft" : "m";
}

export function toggleUnits() {
  const settings = readSettings();
  settings.units = units() === "m" ? "ft" : "m";
  writeSettings(settings);
  return settings.units;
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
