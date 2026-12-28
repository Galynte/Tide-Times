import { createWidget, widget, deleteWidget } from "@zos/ui";
import { replace } from "@zos/router";
import { CATALOG } from "../data/catalog";
import { getSelectedId, setSelectedId } from "../utils/selection";
import { screenSize } from "../utils/screen";

const widgets = [];
// Menu path: [] at the region list, then continent, country, and for the US the state.
let path = [];

function unique(values) {
  const out = [];
  for (let i = 0; i < values.length; i++) {
    if (values[i] && out.indexOf(values[i]) < 0) out.push(values[i]);
  }
  return out;
}

function levelRows() {
  const rows = [];
  if (path.length === 0) {
    const regions = unique(CATALOG.map((s) => s.continent));
    for (let i = 0; i < regions.length; i++) {
      const count = CATALOG.filter((s) => s.continent === regions[i]).length;
      rows.push({ name: regions[i], meta: count + (count === 1 ? " place" : " places"), kind: "region", value: regions[i] });
    }
    return rows;
  }

  rows.push({ name: "‹ Back", meta: path.join(" · "), kind: "back" });
  const inRegion = CATALOG.filter((s) => s.continent === path[0]);

  if (path.length === 1) {
    const countries = unique(inRegion.map((s) => s.country));
    for (let i = 0; i < countries.length; i++) {
      const count = inRegion.filter((s) => s.country === countries[i]).length;
      rows.push({ name: countries[i], meta: count + (count === 1 ? " place" : " places"), kind: "country", value: countries[i] });
    }
    return rows;
  }

  const inCountry = inRegion.filter((s) => s.country === path[1]);
  const states = unique(inCountry.map((s) => s.area));
  if (path.length === 2 && states.length > 0) {
    for (let i = 0; i < states.length; i++) {
      const count = inCountry.filter((s) => s.area === states[i]).length;
      rows.push({ name: states[i], meta: count + (count === 1 ? " place" : " places"), kind: "state", value: states[i] });
    }
    return rows;
  }

  const current = getSelectedId();
  const cities = path.length === 3 ? inCountry.filter((s) => s.area === path[2]) : inCountry;
  for (let i = 0; i < cities.length; i++) {
    const station = cities[i];
    const gauge = station.gauge && station.gauge !== station.place ? station.gauge : "";
    rows.push({
      name: station.place,
      meta: (gauge ? gauge + "  ·  " : "") + (station.id === current ? "selected" : station.datum),
      kind: "city",
      value: station.id,
    });
  }
  return rows;
}

function draw() {
  for (let i = 0; i < widgets.length; i++) deleteWidget(widgets[i]);
  widgets.length = 0;

  const screen = screenSize();
  widgets.push(createWidget(widget.FILL_RECT, { x: 0, y: 0, w: screen.width, h: screen.height, color: 0x0c4a60 }));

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
    data_array: rows,
    data_count: rows.length,
    item_click_func: (list, index) => {
      const row = rows[index];
      if (row.kind === "back") {
        path = path.slice(0, path.length - 1);
        draw();
      } else if (row.kind === "city") {
        setSelectedId(row.value);
        path = [];
        replace({ url: "page/index" });
      } else {
        path = path.concat([row.value]);
        draw();
      }
    },
  }));
}

Page({
  build() {
    path = [];
    draw();
  },
});
