const DEFAULT_ID = "noaa/8518750";

let selectedId = DEFAULT_ID;

export function getSelectedId() {
  return selectedId;
}

export function setSelectedId(id) {
  selectedId = id || DEFAULT_ID;
}
