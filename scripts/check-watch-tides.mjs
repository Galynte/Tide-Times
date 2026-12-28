// Compares the compact watch predictor with @slackwater/engine for every
// station in the menu and checks that each menu entry has a home station.
import { stationsById } from "@slackwater/database";
import { useStation } from "@slackwater/engine";
import { MENU } from "../data/menu.js";
import { stationById } from "../utils/station.js";
import { predictEvents } from "../utils/predict.js";
import { formatClock, upcoming } from "../utils/clock.js";

const HOUR = 3600000;
const nowTimes = [Date.parse("2026-12-28T22:50:00Z"), Date.parse("2031-07-04T09:15:00Z")];
const rows = MENU.split("\n").map((line) => line.split("|"));
let worst = 0;
let plateaus = 0;

for (const [id, place, , , , , datum] of rows) {
  const station = stationById(id);
  if (station.id !== id || station.place !== place) throw new Error("No station data for " + place);
  if (!station.zone) throw new Error("No time zone for " + place);
  const full = useStation(stationsById.get(id));
  for (const now of nowTimes) {
    const events = predictEvents(station, now);
    if (events[0][0] > now - 2 * HOUR) throw new Error("Missing earlier tide for " + place);
    if (upcoming(events, now, 4).length < 4) throw new Error("Missing later tides for " + place);
    const expected = full.getExtremesPrediction({
      start: new Date(now - 30 * HOUR),
      end: new Date(now + 3.5 * 24 * HOUR),
      datum,
    }).extremes;
    for (const e of expected) {
      const t = e.time.getTime();
      const match = events.find((item) => Math.abs(item[0] - t) < 180000 && item[1] === (e.high ? 1 : 0));
      if (!match) {
        // A nearly flat crest can peak at either of two nearby moments.
        const near = events.some((item) => Math.abs(item[0] - t) < 4 * HOUR && item[1] === (e.high ? 1 : 0) && Math.abs(item[2] - e.level * 100) <= 1.5);
        if (near) { plateaus += 1; continue; }
      }
      if (!match || Math.abs(match[2] - e.level * 100) > 1.5) throw new Error(`${place}: tide mismatch at ${e.time.toISOString()}`);
      worst = Math.max(worst, Math.abs(match[0] - t) / 1000);
    }
    const inside = events.filter((item) => item[0] > now - 25 * HOUR && item[0] < now + 3 * 24 * HOUR);
    for (const item of inside) {
      if (!expected.some((e) => Math.abs(item[0] - e.time.getTime()) < 4 * HOUR && item[1] === (e.high ? 1 : 0))) throw new Error(`${place}: unexpected tide`);
    }
  }
}

const ny = stationById("unknown");
if (ny.place !== "New York") throw new Error("Unknown station should fall back to New York");
if (formatClock(Date.parse("2026-12-27T15:33:00Z"), ny.zone) !== "10:33 AM") throw new Error("New York winter time is wrong");
if (formatClock(Date.parse("2027-07-01T15:00:00Z"), ny.zone) !== "11:00 AM") throw new Error("New York summer time is wrong");
if (plateaus > 3) throw new Error("Too many mismatched tides");
console.log(`watch tide check passed for ${rows.length} stations, worst drift ${worst.toFixed(0)} s`);
