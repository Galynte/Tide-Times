import { Time } from "@zos/sensor";
import * as sensor from "@zos/sensor";
import { loadStationEvents } from "./tide-file";
import {
  selectedStation,
  stationById,
  tableBounds,
  units,
} from "./catalog";

const time = new Time();

export {
  selectedStation,
  setSelectedStation,
  stationLabel,
  stations,
  toggleUnits,
  units,
} from "./catalog";

export function nowMs() {
  return time.getTime();
}

export function usesHour12() {
  try {
    if (typeof sensor.TIME_HOUR_FORMAT_12 === "number") {
      return time.getHourFormat() === sensor.TIME_HOUR_FORMAT_12;
    }
    return false;
  } catch (error) {
    return false;
  }
}

export function tideStation(id) {
  const station = id ? stationById(id) : selectedStation();
  return {
    id: station.id,
    place: station.place,
    gauge: station.gauge,
    region: station.region,
    timezone: station.timezone,
    datum: station.datum,
    license: station.license,
    attribution: station.attribution,
    events: loadStationEvents(station.id),
  };
}

export function tableExpired(ms) {
  const bounds = tableBounds();
  return ms < bounds.from || ms > bounds.to;
}

export function zoneOffset(timeZone, ms) {
  const rows = tableBounds().zones[timeZone] || [];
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

export function localParts(ms, timeZone) {
  const shifted = new Date(ms + zoneOffset(timeZone, ms) * 60000);
  return {
    date: shifted.getUTCFullYear() + "-" + pad(shifted.getUTCMonth() + 1) + "-" + pad(shifted.getUTCDate()),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
  };
}

export function formatClock(ms, timeZone) {
  const parts = localParts(ms, timeZone);
  if (!usesHour12()) {
    return pad(parts.hour) + ":" + pad(parts.minute);
  }
  const suffix = parts.hour >= 12 ? " PM" : " AM";
  let hour = parts.hour % 12;
  if (hour === 0) hour = 12;
  return hour + ":" + pad(parts.minute) + suffix;
}

export function formatDay(ms, timeZone) {
  const parts = localParts(ms, timeZone);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const bits = parts.date.split("-");
  return months[Number(bits[1]) - 1] + " " + Number(bits[2]);
}

export function formatHeight(cm) {
  if (units() === "ft") {
    const feet = (cm / 100) * 3.2808399;
    return feet.toFixed(1) + " ft";
  }
  return (cm / 100).toFixed(2) + " m";
}

export function formatUntil(ms, now) {
  let minutes = Math.round((ms - now) / 60000);
  if (minutes < 1) return "now";
  const hours = Math.floor(minutes / 60);
  minutes = minutes % 60;
  if (hours <= 0) return minutes + " min";
  if (hours < 48) return hours + " h " + minutes + " min";
  const days = Math.floor(hours / 24);
  return days + " d " + (hours % 24) + " h";
}

export function upcoming(station, now, limit) {
  const events = station.events;
  let index = 0;
  while (index < events.length && events[index][0] <= now) index++;
  const out = [];
  for (let i = index; i < events.length && out.length < limit; i++) {
    out.push(events[i]);
  }
  return out;
}
