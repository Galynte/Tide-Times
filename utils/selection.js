import { localStorage } from "@zos/storage";

const KEY = "stationId";
const DEFAULT_ID = "noaa/8518750";

let selectedId = DEFAULT_ID;
let loaded = false;

function loadSelection() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = localStorage.getItem(KEY, DEFAULT_ID);
    if (typeof saved === "string" && saved) selectedId = saved;
  } catch (error) {
    selectedId = DEFAULT_ID;
  }
}

export function getSelectedId() {
  loadSelection();
  return selectedId;
}

export function setSelectedId(id) {
  selectedId = typeof id === "string" && id ? id : DEFAULT_ID;
  loaded = true;
  try {
    localStorage.setItem(KEY, selectedId);
  } catch (error) {}
}
