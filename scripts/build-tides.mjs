import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { stationsById } from "@slackwater/database";
import { useStation } from "@slackwater/engine";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const START = new Date("2026-12-01T00:00:00Z");
const END = new Date("2028-02-01T00:00:00Z");

const PLACES = [
  { id: "noaa/8518750", place: "New York", region: "United States" },
  { id: "noaa/8443970", place: "Boston", region: "United States" },
  { id: "noaa/8665530", place: "Charleston", region: "United States" },
  { id: "noaa/8723170", place: "Miami", region: "United States" },
  { id: "noaa/8771450", place: "Galveston", region: "United States" },
  { id: "noaa/9410170", place: "San Diego", region: "United States" },
  { id: "noaa/9410660", place: "Los Angeles", region: "United States" },
  { id: "noaa/9414290", place: "San Francisco", region: "United States" },
  { id: "noaa/9447130", place: "Seattle", region: "United States" },
  { id: "noaa/9455920", place: "Anchorage", region: "United States" },
  { id: "noaa/1612340", place: "Honolulu", region: "United States" },
  { id: "ticon/vancouver_bc-7735-can-meds", place: "Vancouver", region: "Canada" },
  { id: "ticon/halifax-275-can-uhslc_fd", place: "Halifax", region: "Canada" },
  { id: "ticon/sheerness-she-gbr-cmems", place: "London", region: "United Kingdom", gauge: "Sheerness" },
  { id: "ticon/liverpool_gladstone_dock-liv-gbr-bodc", place: "Liverpool", region: "United Kingdom" },
  { id: "ticon/southampton-sou-gbr-da_idh", place: "Southampton", region: "United Kingdom" },
  { id: "ticon/dublin_port-dub-irl-mi_c", place: "Dublin", region: "Ireland" },
  { id: "ticon/cascais-209-prt-uhslc_fd", place: "Lisbon", region: "Portugal", gauge: "Cascais" },
  { id: "ticon/barcelonatg-bar-esp-cmems", place: "Barcelona", region: "Spain" },
  { id: "ticon/marseille-824-fra-uhslc_fd", place: "Marseille", region: "France" },
  { id: "ticon/ijmuiden_buitenhaven-ijmdbthvn-nld-rws", place: "Amsterdam", region: "Netherlands", gauge: "IJmuiden" },
  { id: "ticon/cranz-5950070-deu-wsv", place: "Hamburg", region: "Germany", gauge: "Cranz" },
  { id: "kartverket/OSL", place: "Oslo", region: "Norway" },
  { id: "ticon/reykjavik-reyk-isl-icg", place: "Reykjavik", region: "Iceland" },
  { id: "ticon/tokyo-ma15-jpn-jodc_jma", place: "Tokyo", region: "Japan" },
  { id: "ticon/hong_kong-329-hkg-uhslc_fd", place: "Hong Kong", region: "Hong Kong" },
  { id: "ticon/victoria_dock-337a-sgp-uhslc_rq", place: "Singapore", region: "Singapore" },
  { id: "ticon/manila-370-phl-uhslc_fd", place: "Manila", region: "Philippines" },
  { id: "ticon/jakarta-161a-idn-uhslc_rq", place: "Jakarta", region: "Indonesia" },
  { id: "ticon/fort_denison-333-aus-uhslc_fd", place: "Sydney", region: "Australia" },
  { id: "ticon/melbourne_williamstown-60780-aus-bom", place: "Melbourne", region: "Australia" },
  { id: "ticon/fremantle-62230-aus-bom", place: "Perth", region: "Australia", gauge: "Fremantle" },
  { id: "ticon/auckland-070a-nzl-uhslc_rq", place: "Auckland", region: "New Zealand" },
  { id: "ticon/karachi-147-pak-uhslc_fd", place: "Karachi", region: "Pakistan" },
  { id: "ticon/colombo-115-lka-uhslc_fd", place: "Colombo", region: "Sri Lanka" },
  { id: "ticon/muscat-110-omn-uhslc_fd", place: "Muscat", region: "Oman" },
  { id: "ticon/cape_town-704-zaf-uhslc_fd", place: "Cape Town", region: "South Africa" },
  { id: "ticon/lagos-233a-nga-uhslc_rq", place: "Lagos", region: "Nigeria" },
  { id: "ticon/ilha_fiscal_rj-280-bra-uhslc_fd", place: "Rio de Janeiro", region: "Brazil" },
  { id: "ticon/buenos_aires-285a-arg-uhslc_rq", place: "Buenos Aires", region: "Argentina" },
  { id: "ticon/valparaiso-081-chl-uhslc_fd", place: "Valparaiso", region: "Chile" },
  { id: "ticon/balboa-302-pan-uhslc_fd", place: "Panama City", region: "Panama", gauge: "Balboa" },
];

function offsetMinutes(ms, timeZone) {
  const date = new Date(ms);
  const local = new Date(date.toLocaleString("en-US", { timeZone }));
  const utc = new Date(date.toLocaleString("en-US", { timeZone: "UTC" }));
  return Math.round((local.getTime() - utc.getTime()) / 60000);
}

function zoneTable(timeZone) {
  const rows = [];
  let previous = null;
  for (let ms = START.getTime() - 2 * 86400000; ms <= END.getTime() + 2 * 86400000; ms += 3600000) {
    const offset = offsetMinutes(ms, timeZone);
    if (offset !== previous) {
      rows.push([ms, offset]);
      previous = offset;
    }
  }
  return rows;
}

function predict(station) {
  const predictor = useStation(station);
  const datum = station.chart_datum || predictor.defaultDatum;
  const result = predictor.getExtremesPrediction({
    start: START,
    end: END,
    datum,
  });
  return {
    datum: result.datum || datum || "",
    events: result.extremes.map((item) => [
      item.time.getTime(),
      item.high ? 1 : 0,
      Math.round(Number(item.level) * 100),
    ]),
  };
}

const stations = [];
const eventsById = {};
const zones = {};

for (const place of PLACES) {
  const station = stationsById.get(place.id);
  if (!station) {
    throw new Error(`Missing station ${place.id}`);
  }
  if (!station.harmonic_constituents || station.harmonic_constituents.length === 0) {
    throw new Error(`Station ${place.id} has no harmonics`);
  }
  if (!station.timezone) {
    throw new Error(`Station ${place.id} has no timezone`);
  }
  const predicted = predict(station);
  if (predicted.events.length < 100) {
    throw new Error(`Too few tides for ${place.place}: ${predicted.events.length}`);
  }
  if (!zones[station.timezone]) {
    zones[station.timezone] = zoneTable(station.timezone);
  }
  stations.push({
    id: place.id,
    place: place.place,
    gauge: place.gauge || station.name,
    region: place.region,
    timezone: station.timezone,
    datum: predicted.datum,
    license: station.license?.type || "unknown",
    commercialUse: station.license?.commercial_use !== false,
    attribution: station.attribution || "",
  });
  eventsById[place.id] = predicted.events;
  console.log(`${place.place}: ${predicted.events.length} tides, datum ${predicted.datum}`);
}

const battery = { events: eventsById["noaa/8518750"] };
const expected = [
  ["H", "2026-12-27T03:19:00Z"],
  ["L", "2026-12-27T09:23:00Z"],
  ["H", "2026-12-27T15:33:00Z"],
  ["L", "2026-12-27T22:08:00Z"],
];
for (const [kind, iso] of expected) {
  const target = Date.parse(iso);
  const match = battery.events.find((event) => Math.abs(event[0] - target) <= 3 * 60000 && (kind === "H") === (event[1] === 1));
  if (!match) {
    throw new Error(`Battery tide ${kind} ${iso} was not within 3 minutes of the generated table`);
  }
}
console.log("Battery check passed");

const stationsOutput = `// Generated by scripts/build-tides.mjs. Do not edit by hand.
export const VALID_FROM = ${START.getTime()};
export const VALID_TO = ${END.getTime()};
export const STATIONS = ${JSON.stringify(stations)};
export const ZONES = ${JSON.stringify(zones)};
`;
const eventsOutput = `// Generated by scripts/build-tides.mjs. Do not edit by hand.
export const EVENTS = ${JSON.stringify(eventsById)};
`;

mkdirSync(join(root, "data"), { recursive: true });
writeFileSync(join(root, "data", "stations.js"), stationsOutput);
writeFileSync(join(root, "data", "events.js"), eventsOutput);

const assetTargets = ["bip-max", "bip-6", "bip-max.w432-s", "bip-max.w450-s"];
for (const target of assetTargets) {
  const dir = join(root, "assets", target, "tides");
  mkdirSync(dir, { recursive: true });
  for (const station of stations) {
    const file = station.id.replace("/", "_") + ".json";
    writeFileSync(join(dir, file), JSON.stringify(eventsById[station.id]));
  }
}

console.log(`wrote data/stations.js (${Math.round(stationsOutput.length / 1024)} KB)`);
console.log(`wrote data/events.js (${Math.round(eventsOutput.length / 1024)} KB)`);
console.log(`wrote per-station tide files for ${assetTargets.join(", ")}`);
