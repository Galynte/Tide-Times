import { readFileSync, writeFileSync } from "@zos/fs";

const SETTINGS_PATH = "tide-station.txt";
const DEFAULT_ID = "noaa/8518750";

let selectedId = DEFAULT_ID;
let loaded = false;

function loadSelection() {
  if (loaded) return;
  loaded = true;
  try {
    const text = readFileSync({
      path: SETTINGS_PATH,
      options: { encoding: "utf8" },
    });
    if (typeof text === "string" && text) selectedId = text;
  } catch (error) {}
}

export function getSelectedId() {
  loadSelection();
  return selectedId;
}

export function setSelectedId(id) {
  selectedId = id || DEFAULT_ID;
  loaded = true;
  try {
    writeFileSync({
      path: SETTINGS_PATH,
      data: selectedId,
      options: { encoding: "utf8" },
    });
  } catch (error) {}
}
