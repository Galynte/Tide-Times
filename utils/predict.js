import "./polyfill.js";
import { useStation } from "../vendor/tide-engine.js";

const HOUR = 3600000;
const cache = {};

function unpack(list) {
  const out = [];
  for (let i = 0; i < list.length; i++) {
    out.push({ name: list[i][0], amplitude: list[i][1], phase: list[i][2] });
  }
  return out;
}

function stationFor(entry) {
  if (entry.ref) {
    return {
      id: entry.id,
      kind: "tide",
      type: "subordinate",
      chart_datum: entry.datum,
      datums: entry.datums,
      offsets: entry.off,
      reference: {
        id: entry.ref.id || entry.id + "-ref",
        kind: "tide",
        type: "reference",
        latitude: entry.ref.lat,
        chart_datum: entry.ref.datum,
        datums: entry.ref.datums,
        harmonic_constituents: unpack(entry.ref.hc),
      },
    };
  }
  return {
    id: entry.id,
    kind: "tide",
    type: "reference",
    latitude: entry.lat,
    chart_datum: entry.datum,
    datums: entry.datums,
    harmonic_constituents: unpack(entry.hc),
  };
}

// Predicts high and low tides around `now`, as [timeMs, isHigh, heightCm].
export function predictEvents(entry, now) {
  const dayKey = entry.id + ":" + Math.floor(now / (6 * HOUR));
  if (cache[dayKey]) return cache[dayKey];

  const station = stationFor(entry);
  const options = {
    start: new Date(now - 30 * HOUR),
    end: new Date(now + 8 * 24 * HOUR),
    datum: entry.datum,
  };
  let result;
  if (station.reference) {
    result = useStation(station, 0, { reference: station.reference }).getExtremesPrediction(options);
  } else {
    result = useStation(station).getExtremesPrediction(options);
  }

  const events = [];
  for (let i = 0; i < result.extremes.length; i++) {
    const item = result.extremes[i];
    events.push([item.time.getTime(), item.high ? 1 : 0, Math.round(item.level * 100)]);
  }
  cache[dayKey] = events;
  return events;
}
