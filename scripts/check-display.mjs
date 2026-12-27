import { EVENTS } from "../data/events.js";
import { STATIONS, ZONES } from "../data/stations.js";

function offsetMinutes(ms, timeZone) {
  const date = new Date(ms);
  const local = new Date(date.toLocaleString("en-US", { timeZone }));
  const utc = new Date(date.toLocaleString("en-US", { timeZone: "UTC" }));
  return Math.round((local.getTime() - utc.getTime()) / 60000);
}

function zoneOffset(timeZone, ms) {
  const rows = ZONES[timeZone] || [];
  let offset = 0;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i][0] <= ms) offset = rows[i][1];
    else break;
  }
  return offset;
}

function pad(value) {
  return value < 10 ? "0" + value : "" + value;
}

function localClock(ms, timeZone) {
  const shifted = new Date(ms + zoneOffset(timeZone, ms) * 60000);
  return pad(shifted.getUTCHours()) + ":" + pad(shifted.getUTCMinutes());
}

const ny = STATIONS.find((station) => station.id === "noaa/8518750");
const event = EVENTS[ny.id].find((item) => Math.abs(item[0] - Date.parse("2026-12-27T15:33:00Z")) <= 3 * 60000 && item[1] === 1);
if (!event) {
  throw new Error("Missing New York high tide near 15:33 UTC");
}
const clock = localClock(event[0], ny.timezone);
if (clock !== "10:33") {
  throw new Error("Expected New York local time 10:33, got " + clock);
}
const expectedOffset = offsetMinutes(event[0], ny.timezone);
if (zoneOffset(ny.timezone, event[0]) !== expectedOffset) {
  throw new Error("Zone offset table does not match America/New_York");
}
console.log("display check passed", clock, "EST");
