function pad(value) {
  return value < 10 ? "0" + value : "" + value;
}

export function nowMs() {
  const now = Date.now();
  if (now > 100000000000) return now;
  return now * 1000;
}

let parsedZone = null;
let parsedRows = [];

// `timeZone` is a packed table from data/catalog.js: "minutes:offset,...".
export function zoneOffset(timeZone, ms) {
  if (timeZone !== parsedZone) {
    const cells = timeZone ? timeZone.split(",") : [];
    parsedRows = [];
    for (let i = 0; i < cells.length; i++) {
      const cut = cells[i].indexOf(":");
      parsedRows.push([Number(cells[i].substring(0, cut)) * 60000, Number(cells[i].substring(cut + 1))]);
    }
    parsedZone = timeZone;
  }
  let offset = 0;
  for (let i = 0; i < parsedRows.length; i++) {
    if (parsedRows[i][0] <= ms) offset = parsedRows[i][1];
    else break;
  }
  return offset;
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

export function upcoming(events, now, limit) {
  let index = 0;
  while (index < events.length && events[index][0] <= now) index++;
  const out = [];
  for (let i = index; i < events.length && out.length < limit; i++) {
    out.push(events[i]);
  }
  return out;
}

export function curveLevel(start, end, at) {
  const span = end[0] - start[0];
  if (span <= 0) return end[2];
  const progress = (at - start[0]) / span;
  const wave = (1 - Math.cos(Math.PI * progress)) / 2;
  return start[2] + (end[2] - start[2]) * wave;
}
