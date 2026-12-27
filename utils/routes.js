export function pageForStation(id) {
  if (id === "noaa/8518750") return "page/index";
  return "page/h_" + id.replace(/[^a-zA-Z0-9]/g, "_");
}
