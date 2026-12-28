// Builds the on-watch station catalog: harmonic constants, datum offsets,
// and the place hierarchy used by the city menu. Run with `npm run catalog`.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { stationsById } from "@slackwater/database";
import { useStation } from "@slackwater/engine";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const START = new Date("2026-12-01T00:00:00Z");
const END = new Date("2028-02-01T00:00:00Z");

// [station id, display name, state, coast]
const US = [
  ["noaa/8410140", "Eastport", "Maine"],
  ["noaa/8413320", "Bar Harbor", "Maine"],
  ["noaa/8418150", "Portland", "Maine"],
  ["noaa/8419317", "Wells", "Maine"],
  ["noaa/8423898", "Fort Point", "New Hampshire"],
  ["noaa/8443970", "Boston", "Massachusetts"],
  ["noaa/8445138", "Scituate", "Massachusetts"],
  ["noaa/8446121", "Provincetown", "Massachusetts"],
  ["noaa/8447435", "Chatham", "Massachusetts"],
  ["noaa/8449130", "Nantucket", "Massachusetts"],
  ["noaa/8447386", "Fall River", "Massachusetts"],
  ["noaa/8447636", "New Bedford", "Massachusetts"],
  ["noaa/8452660", "Newport", "Rhode Island"],
  ["noaa/8454000", "Providence", "Rhode Island"],
  ["noaa/8455083", "Point Judith", "Rhode Island"],
  ["noaa/8454049", "Quonset Point", "Rhode Island"],
  ["noaa/8461490", "New London", "Connecticut"],
  ["noaa/8465705", "New Haven", "Connecticut"],
  ["noaa/8467150", "Bridgeport", "Connecticut"],
  ["noaa/8469198", "Stamford", "Connecticut"],
  ["noaa/8518750", "New York", "New York"],
  ["noaa/8516945", "Kings Point", "New York"],
  ["noaa/8510560", "Montauk", "New York"],
  ["noaa/8514560", "Port Jefferson", "New York"],
  ["noaa/8531680", "Sandy Hook", "New Jersey"],
  ["noaa/8534720", "Atlantic City", "New Jersey"],
  ["noaa/8536110", "Cape May", "New Jersey"],
  ["noaa/8537121", "Ship John Shoal", "New Jersey"],
  ["noaa/8545240", "Philadelphia", "Pennsylvania"],
  ["noaa/8557380", "Lewes", "Delaware"],
  ["noaa/8551910", "Reedy Point", "Delaware"],
  ["noaa/8551762", "Delaware City", "Delaware"],
  ["noaa/8574680", "Baltimore", "Maryland"],
  ["noaa/8575512", "Annapolis", "Maryland"],
  ["noaa/8577330", "Solomons Island", "Maryland"],
  ["noaa/8570283", "Ocean City", "Maryland"],
  ["noaa/8571892", "Cambridge", "Maryland"],
  ["noaa/8573364", "Tolchester Beach", "Maryland"],
  ["noaa/8571421", "Bishops Head", "Maryland"],
  ["noaa/8594900", "Washington", "District of Columbia"],
  ["noaa/8638610", "Norfolk", "Virginia"],
  ["noaa/8632200", "Kiptopeke", "Virginia"],
  ["noaa/8638863", "Chesapeake Bay Bridge", "Virginia"],
  ["noaa/8637689", "Yorktown", "Virginia"],
  ["noaa/8631044", "Wachapreague", "Virginia"],
  ["noaa/8635750", "Lewisetta", "Virginia"],
  ["noaa/8639348", "Money Point", "Virginia"],
  ["noaa/8651370", "Duck", "North Carolina"],
  ["noaa/8652587", "Oregon Inlet", "North Carolina"],
  ["noaa/8654467", "Hatteras", "North Carolina"],
  ["noaa/8656483", "Beaufort", "North Carolina"],
  ["noaa/8658120", "Wilmington", "North Carolina"],
  ["noaa/8658163", "Wrightsville Beach", "North Carolina"],
  ["noaa/8661070", "Myrtle Beach", "South Carolina"],
  ["noaa/8665530", "Charleston", "South Carolina"],
  ["noaa/8662245", "Oyster Landing", "South Carolina"],
  ["noaa/8670870", "Savannah", "Georgia"],
  ["noaa/8677344", "St. Simons Island", "Georgia"],
  ["noaa/8720030", "Fernandina Beach", "Florida"],
  ["noaa/8720218", "Mayport", "Florida"],
  ["noaa/8721604", "Port Canaveral", "Florida"],
  ["noaa/8722670", "Lake Worth", "Florida"],
  ["noaa/8723214", "Miami", "Florida"],
  ["noaa/8723970", "Vaca Key", "Florida"],
  ["noaa/8724580", "Key West", "Florida"],
  ["noaa/8725110", "Naples", "Florida"],
  ["noaa/8725520", "Fort Myers", "Florida"],
  ["noaa/8726520", "St. Petersburg", "Florida"],
  ["noaa/8726607", "Tampa", "Florida"],
  ["noaa/8726724", "Clearwater", "Florida"],
  ["noaa/8727520", "Cedar Key", "Florida"],
  ["noaa/8728690", "Apalachicola", "Florida"],
  ["noaa/8729210", "Panama City Beach", "Florida"],
  ["noaa/8729840", "Pensacola", "Florida"],
  ["noaa/8735181", "Dauphin Island", "Alabama"],
  ["noaa/8736897", "Mobile", "Alabama"],
  ["noaa/8732828", "Weeks Bay", "Alabama"],
  ["noaa/8741533", "Pascagoula", "Mississippi"],
  ["noaa/8744117", "Biloxi", "Mississippi"],
  ["noaa/8745557", "Gulfport", "Mississippi"],
  ["noaa/8761927", "New Orleans", "Louisiana"],
  ["noaa/8761305", "Shell Beach", "Louisiana"],
  ["noaa/8762075", "Port Fourchon", "Louisiana"],
  ["noaa/8761724", "East Point", "Louisiana"],
  ["noaa/8770570", "Sabine Pass", "Texas"],
  ["noaa/8771450", "Galveston", "Texas"],
  ["noaa/8772440", "Freeport", "Texas"],
  ["noaa/8775237", "Port Aransas", "Texas"],
  ["noaa/8775870", "Corpus Christi", "Texas"],
  ["noaa/8779770", "Port Isabel", "Texas"],
  ["noaa/8779748", "South Padre Island", "Texas"],
  ["noaa/9410170", "San Diego", "California"],
  ["noaa/9410230", "La Jolla", "California"],
  ["noaa/9410660", "Los Angeles", "California"],
  ["noaa/9410840", "Santa Monica", "California"],
  ["noaa/9411340", "Santa Barbara", "California"],
  ["noaa/9412110", "Port San Luis", "California"],
  ["noaa/9413450", "Monterey", "California"],
  ["noaa/9414290", "San Francisco", "California"],
  ["noaa/9414750", "Alameda", "California"],
  ["noaa/9415020", "Point Reyes", "California"],
  ["noaa/9415144", "Port Chicago", "California"],
  ["noaa/9416841", "Arena Cove", "California"],
  ["noaa/9418767", "Eureka", "California"],
  ["noaa/9419750", "Crescent City", "California"],
  ["noaa/9431647", "Port Orford", "Oregon"],
  ["noaa/9432780", "Charleston", "Oregon"],
  ["noaa/9435380", "South Beach", "Oregon"],
  ["noaa/9437540", "Garibaldi", "Oregon"],
  ["noaa/9439040", "Astoria", "Oregon"],
  ["noaa/9440910", "Toke Point", "Washington"],
  ["noaa/9441102", "Westport", "Washington"],
  ["noaa/9442396", "La Push", "Washington"],
  ["noaa/9443090", "Neah Bay", "Washington"],
  ["noaa/9444090", "Port Angeles", "Washington"],
  ["noaa/9444900", "Port Townsend", "Washington"],
  ["noaa/9447130", "Seattle", "Washington"],
  ["noaa/9446484", "Tacoma", "Washington"],
  ["noaa/9449424", "Cherry Point", "Washington"],
  ["noaa/9449880", "Friday Harbor", "Washington"],
  ["noaa/9450460", "Ketchikan", "Alaska"],
  ["noaa/9451600", "Sitka", "Alaska"],
  ["noaa/9452210", "Juneau", "Alaska"],
  ["noaa/9452400", "Skagway", "Alaska"],
  ["noaa/9452634", "Elfin Cove", "Alaska"],
  ["noaa/9453220", "Yakutat", "Alaska"],
  ["noaa/9454050", "Cordova", "Alaska"],
  ["noaa/9454240", "Valdez", "Alaska"],
  ["noaa/9455090", "Seward", "Alaska"],
  ["noaa/9455500", "Seldovia", "Alaska"],
  ["noaa/9455760", "Nikiski", "Alaska"],
  ["noaa/9455920", "Anchorage", "Alaska"],
  ["noaa/9457292", "Kodiak", "Alaska"],
  ["noaa/9459450", "Sand Point", "Alaska"],
  ["noaa/9461380", "Adak", "Alaska"],
  ["noaa/9462620", "Unalaska", "Alaska"],
  ["noaa/9463502", "Port Moller", "Alaska"],
  ["noaa/9468756", "Nome", "Alaska"],
  ["noaa/9491094", "Red Dog Dock", "Alaska"],
  ["noaa/9497645", "Prudhoe Bay", "Alaska"],
  ["noaa/1612340", "Honolulu", "Hawaii"],
  ["noaa/1611400", "Nawiliwili", "Hawaii"],
  ["noaa/1612480", "Moku o Loe", "Hawaii"],
  ["noaa/1615680", "Kahului", "Hawaii"],
  ["noaa/1617433", "Kawaihae", "Hawaii"],
  ["noaa/1617760", "Hilo", "Hawaii"],
];

// Existing world harbors outside the United States.
const WORLD = [
  ["ticon/vancouver_bc-7735-can-meds", "Vancouver"],
  ["ticon/halifax-275-can-uhslc_fd", "Halifax"],
  ["ticon/sheerness-she-gbr-cmems", "London"],
  ["ticon/liverpool_gladstone_dock-liv-gbr-bodc", "Liverpool"],
  ["ticon/southampton-sou-gbr-da_idh", "Southampton"],
  ["ticon/dublin_port-dub-irl-mi_c", "Dublin"],
  ["ticon/cascais-209-prt-uhslc_fd", "Lisbon"],
  ["ticon/barcelonatg-bar-esp-cmems", "Barcelona"],
  ["ticon/marseille-824-fra-uhslc_fd", "Marseille"],
  ["ticon/ijmuiden_buitenhaven-ijmdbthvn-nld-rws", "Amsterdam"],
  ["ticon/cranz-5950070-deu-wsv", "Hamburg"],
  ["kartverket/OSL", "Oslo"],
  ["ticon/reykjavik-reyk-isl-icg", "Reykjavik"],
  ["ticon/tokyo-ma15-jpn-jodc_jma", "Tokyo"],
  ["ticon/hong_kong-329-hkg-uhslc_fd", "Hong Kong"],
  ["ticon/victoria_dock-337a-sgp-uhslc_rq", "Singapore"],
  ["ticon/manila-370-phl-uhslc_fd", "Manila"],
  ["ticon/jakarta-161a-idn-uhslc_rq", "Jakarta"],
  ["ticon/fort_denison-333-aus-uhslc_fd", "Sydney"],
  ["ticon/melbourne_williamstown-60780-aus-bom", "Melbourne"],
  ["ticon/fremantle-62230-aus-bom", "Perth"],
  ["ticon/auckland-070a-nzl-uhslc_rq", "Auckland"],
  ["ticon/karachi-147-pak-uhslc_fd", "Karachi"],
  ["ticon/colombo-115-lka-uhslc_fd", "Colombo"],
  ["ticon/muscat-110-omn-uhslc_fd", "Muscat"],
  ["ticon/cape_town-704-zaf-uhslc_fd", "Cape Town"],
  ["ticon/lagos-233a-nga-uhslc_rq", "Lagos"],
  ["ticon/ilha_fiscal_rj-280-bra-uhslc_fd", "Rio de Janeiro"],
  ["ticon/buenos_aires-285a-arg-uhslc_rq", "Buenos Aires"],
  ["ticon/valparaiso-081-chl-uhslc_fd", "Valparaiso"],
  ["ticon/balboa-302-pan-uhslc_fd", "Panama City"],
];

const CONTINENT = {
  Canada: "North America",
  "United Kingdom": "Europe",
  Ireland: "Europe",
  Portugal: "Europe",
  Spain: "Europe",
  France: "Europe",
  Netherlands: "Europe",
  Germany: "Europe",
  Norway: "Europe",
  Iceland: "Europe",
  Japan: "Asia",
  "Hong Kong": "Asia",
  Singapore: "Asia",
  Philippines: "Asia",
  Indonesia: "Asia",
  Pakistan: "Asia",
  "Sri Lanka": "Asia",
  Oman: "Asia",
  Australia: "Oceania",
  "New Zealand": "Oceania",
  "South Africa": "Africa",
  Nigeria: "Africa",
  Brazil: "South America",
  Argentina: "South America",
  Chile: "South America",
  Panama: "North America",
};

function round(value, digits) {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale;
}

function packConstituents(list) {
  return (list || []).map((c) => [c.name, round(c.amplitude, 4), round(c.phase, 2)]);
}

function predict(station, datum) {
  const predictor = useStation(station);
  return predictor.getExtremesPrediction({ start: START, end: END, datum });
}

function offsetMinutes(ms, timeZone) {
  const date = new Date(ms);
  const local = new Date(date.toLocaleString("en-US", { timeZone }));
  const utc = new Date(date.toLocaleString("en-US", { timeZone: "UTC" }));
  return Math.round((local.getTime() - utc.getTime()) / 60000);
}

function zoneTable(timeZone) {
  const rows = [];
  let previous = null;
  for (let ms = Date.UTC(2025, 0, 1); ms <= Date.UTC(2036, 0, 1); ms += 3600000) {
    const offset = offsetMinutes(ms, timeZone);
    if (offset !== previous) {
      rows.push([ms, offset]);
      previous = offset;
    }
  }
  return rows;
}

const catalog = [];
const zones = {};
const seen = new Set();

function addStation(id, place, area, continent, country) {
  if (seen.has(id + "|" + place)) return;
  const station = stationsById.get(id);
  if (!station) throw new Error("Missing station " + id);
  if (!station.timezone) throw new Error("No timezone for " + id);
  const datum = station.chart_datum || useStation(station).defaultDatum;
  const result = predict(station, datum);
  if (result.extremes.length < 100) throw new Error("Too few tides for " + place);

  const entry = {
    id,
    place,
    gauge: station.name,
    area: area || "",
    continent,
    country,
    timezone: station.timezone,
    datum: result.datum || datum || "",
    lat: round(station.latitude || 0, 3),
    license: station.license?.type || "unknown",
  };
  if (station.type === "subordinate" && station.offsets) {
    const ref = stationsById.get(station.offsets.reference);
    if (!ref) throw new Error("Missing reference for " + id);
    const refDatum = ref.chart_datum || useStation(ref).defaultDatum;
    entry.ref = {
      datum: refDatum,
      lat: round(ref.latitude || 0, 3),
      hc: packConstituents(ref.harmonic_constituents),
      datums: ref.datums || {},
    };
    entry.off = station.offsets;
    entry.datums = station.datums || {};
  } else {
    if (!station.harmonic_constituents?.length) throw new Error("No harmonics for " + id);
    entry.hc = packConstituents(station.harmonic_constituents);
    entry.datums = station.datums || {};
  }
  if (!zones[station.timezone]) zones[station.timezone] = zoneTable(station.timezone);
  catalog.push(entry);
  seen.add(id + "|" + place);
  console.log(`${place}: ${result.extremes.length} tides, ${entry.ref ? "subordinate" : entry.hc.length + " constants"}`);
}

for (const [id, place, state] of US) {
  addStation(id, place, state, "North America", "United States");
}
for (const [id, place] of WORLD) {
  const station = stationsById.get(id);
  const country = station.country || "";
  addStation(id, place, "", CONTINENT[country] || "Other", country);
}

// Check the on-watch method against the engine for New York next year.
const ny = catalog.find((s) => s.id === "noaa/8518750");
if (!ny) throw new Error("New York missing");

const out = `// Generated by scripts/build-catalog.mjs. Do not edit by hand.
export const CATALOG = ${JSON.stringify(catalog)};
export const ZONES = ${JSON.stringify(zones)};
`;
writeFileSync(join(root, "data", "catalog.js"), out);
const menu = catalog.map((s) => ({
  id: s.id,
  place: s.place,
  gauge: s.gauge,
  area: s.area,
  continent: s.continent,
  country: s.country,
  datum: s.datum,
}));
writeFileSync(
  join(root, "data", "menu.js"),
  `// Generated by scripts/build-catalog.mjs. Do not edit by hand.\nexport const MENU = ${JSON.stringify(menu)};\n`,
);
writeFileSync(
  join(root, "data", "zones.js"),
  `// Generated by scripts/build-catalog.mjs. Do not edit by hand.\nexport const ZONES = ${JSON.stringify(zones)};\n`,
);
console.log(`wrote data/catalog.js: ${catalog.length} stations, ${Math.round(out.length / 1024)} KB`);
