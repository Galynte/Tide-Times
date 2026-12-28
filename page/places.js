import { createWidget, widget, deleteWidget, align, text_style } from "@zos/ui";
import { replace } from "@zos/router";
import { MENU as MENU_TEXT } from "../data/menu";
import { getSelectedId, setSelectedId } from "../utils/selection";
import { screenSize } from "../utils/screen";

let MENU = [];
const widgets = [];

function loadMenu() {
  const lines = MENU_TEXT.split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const f = lines[i].split("|");
    out.push({ id: f[0], place: f[1], gauge: f[2], area: f[3], continent: f[4], country: f[5], datum: f[6] });
  }
  return out;
}
// Menu path: [] at the region list, then continent, country, and for the US the state.
let path = [];

function unique(values) {
  const out = [];
  for (let i = 0; i < values.length; i++) {
    if (values[i] && out.indexOf(values[i]) < 0) out.push(values[i]);
  }
  return out;
}

function byName(a, b) {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  return x < y ? -1 : x > y ? 1 : 0;
}

function matching(test) {
  const out = [];
  for (let i = 0; i < MENU.length; i++) {
    if (test(MENU[i])) out.push(MENU[i]);
  }
  return out;
}

function placesLabel(count) {
  return count + (count === 1 ? " place" : " places");
}

function levelRows() {
  const rows = [];
  if (path.length === 0) {
    rows.push({ name: "Back", meta: "Tide screen", kind: "home" });
    const regions = unique(MENU.map((s) => s.continent));
    for (let i = 0; i < regions.length; i++) {
      const region = regions[i];
      rows.push({ name: region, meta: placesLabel(matching((s) => s.continent === region).length), kind: "region", value: region });
    }
    return rows;
  }

  rows.push({ name: "Back", meta: path.join(" / "), kind: "back" });
  const inRegion = matching((s) => s.continent === path[0]);

  if (path.length === 1) {
    const countries = unique(inRegion.map((s) => s.country));
    for (let i = 0; i < countries.length; i++) {
      const country = countries[i];
      rows.push({ name: country, meta: placesLabel(matching((s) => s.continent === path[0] && s.country === country).length), kind: "country", value: country });
    }
    return rows;
  }

  const inCountry = matching((s) => s.continent === path[0] && s.country === path[1]);
  const states = unique(inCountry.map((s) => s.area)).sort(byName);
  if (path.length === 2 && states.length > 0) {
    for (let i = 0; i < states.length; i++) {
      const state = states[i];
      rows.push({ name: state, meta: placesLabel(matching((s) => s.continent === path[0] && s.country === path[1] && s.area === state).length), kind: "state", value: state });
    }
    return rows;
  }

  const current = getSelectedId();
  const cities = path.length === 3 ? matching((s) => s.continent === path[0] && s.country === path[1] && s.area === path[2]) : inCountry;
  cities.sort((a, b) => byName(a.place, b.place));
  for (let i = 0; i < cities.length; i++) {
    const station = cities[i];
    const gauge = station.gauge && station.gauge !== station.place ? station.gauge : "";
    rows.push({
      name: station.place,
      meta: (gauge ? gauge + "  /  " : "") + (station.id === current ? "selected" : station.datum),
      kind: "city",
      value: station.id,
    });
  }
  return rows;
}

function clear() {
  for (let i = 0; i < widgets.length; i++) deleteWidget(widgets[i]);
  widgets.length = 0;
}

function draw() {
  clear();
  const screen = screenSize();
  widgets.push(createWidget(widget.FILL_RECT, { x: 0, y: 0, w: screen.width, h: screen.height, color: 0x0c4a60 }));

  try {
    if (MENU.length === 0) throw new Error("No cities were found.");
    const rows = levelRows();
    widgets.push(createWidget(widget.SCROLL_LIST, {
      x: 0,
      y: 68,
      w: screen.width,
      h: screen.height - 68,
      item_space: 8,
      item_config: [
        {
          type_id: 1,
          item_height: 72,
          item_bg_color: 0x145e78,
          item_bg_radius: 16,
          text_view: [
            { x: 16, y: 8, w: screen.width - 48, h: 32, key: "name", color: 0xffffff, text_size: 22 },
            { x: 16, y: 40, w: screen.width - 48, h: 24, key: "meta", color: 0xd7f4ff, text_size: 16 },
          ],
          text_view_count: 2,
        },
      ],
      item_config_count: 1,
      data_array: rows.map((row) => ({ name: row.name, meta: row.meta })),
      data_count: rows.length,
      item_click_func: (list, index) => {
        const row = rows[index];
        if (!row) return;
        if (row.kind === "home") {
          replace({ url: "page/index" });
        } else if (row.kind === "back") {
          path = path.slice(0, path.length - 1);
          draw();
        } else if (row.kind === "city") {
          setSelectedId(row.value);
          replace({ url: "page/index" });
        } else {
          path = path.concat([row.value]);
          draw();
        }
      },
    }));
  } catch (error) {
    widgets.push(createWidget(widget.TEXT, {
      x: 16,
      y: 100,
      w: screen.width - 32,
      h: 240,
      color: 0xffffff,
      text_size: 20,
      align_h: align.CENTER_H,
      text_style: text_style.WRAP,
      text: "Could not open the city list. " + (error && error.message ? error.message : ""),
    }));
    widgets.push(createWidget(widget.BUTTON, {
      x: 40,
      y: 350,
      w: screen.width - 80,
      h: 50,
      radius: 16,
      text: "Back",
      text_size: 22,
      color: 0x083040,
      normal_color: 0xf4fbff,
      press_color: 0xd5eef6,
      click_func: () => {
        replace({ url: "page/index" });
      },
    }));
  }
}

Page({
  build() {
    path = [];
    widgets.length = 0;
    try {
      MENU = loadMenu();
    } catch (error) {
      MENU = [];
    }
    draw();
  },

  onDestroy() {
    widgets.length = 0;
    MENU = [];
  },
});
