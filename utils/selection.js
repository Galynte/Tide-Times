import { localStorage } from "@zos/storage";
import { STATIONS } from "../data/stations.js";

const KEY = "stationId";
const DEFAULT_ID = "noaa/8518750";

let selectedId = DEFAULT_ID;
let loaded = false;

function isKnownStation(id) {
  for (let i = 0; i < STATIONS.length; i++) {
    if (STATIONS[i].id === id) return true;
  }
  return false;
}

function loadSelection() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = localStorage.getItem(KEY, DEFAULT_ID);
    if (typeof saved === "string" && isKnownStation(saved)) selectedId = saved;
  } catch (error) {
    selectedId = DEFAULT_ID;
  }
}

export function getSelectedId() {
  loadSelection();
  return selectedId;
}

export function setSelectedId(id) {
  selectedId = isKnownStation(id) ? id : DEFAULT_ID;
  loaded = true;
  try {
    localStorage.setItem(KEY, selectedId);
  } catch (error) {}
}
