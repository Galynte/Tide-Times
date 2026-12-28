import { localStorage } from "@zos/storage";

const KEY = "stationId";
const PENDING_KEY = "pendingStationId";
const DEFAULT_ID = "noaa/8518750";

let fallbackId = DEFAULT_ID;

export function getSelectedId() {
  try {
    const saved = localStorage.getItem(KEY, fallbackId);
    if (typeof saved === "string" && saved) fallbackId = saved;
  } catch (error) {}
  return fallbackId;
}

export function setSelectedId(id) {
  fallbackId = typeof id === "string" && id ? id : DEFAULT_ID;
  try {
    localStorage.setItem(KEY, fallbackId);
  } catch (error) {}
}

// Marks a station as loading. If the last attempt never finished, the app
// opens New York instead, so one failing station cannot block every launch.
export function beginLoad() {
  let id = getSelectedId();
  try {
    const pending = localStorage.getItem(PENDING_KEY, "");
    if (pending && pending === id && id !== DEFAULT_ID) {
      id = DEFAULT_ID;
      setSelectedId(id);
    }
    localStorage.setItem(PENDING_KEY, id);
  } catch (error) {}
  return id;
}

export function finishLoad() {
  try {
    localStorage.setItem(PENDING_KEY, "none");
  } catch (error) {}
}
