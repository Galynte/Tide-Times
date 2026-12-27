import { createWidget, widget } from "@zos/ui";
import { replace } from "@zos/router";
import { STATIONS } from "../data/stations";
import { getSelectedId, setSelectedId } from "../utils/selection";
import { pageForStation } from "../utils/routes";
import { screenSize } from "../utils/screen";

function label(station) {
  if (station.gauge && station.gauge !== station.place) {
    return station.place + " · " + station.gauge;
  }
  return station.place;
}

Page({
  build() {
    const screen = screenSize();
    createWidget(widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: screen.width,
      h: screen.height,
      color: 0x0c4a60,
    });

    const current = getSelectedId();
    const rows = [];
    for (let i = 0; i < STATIONS.length; i++) {
      const station = STATIONS[i];
      rows.push({
        name: label(station),
        meta: station.region + (station.id === current ? "  ·  selected" : ""),
      });
    }

    createWidget(widget.SCROLL_LIST, {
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
        const station = STATIONS[index];
        setSelectedId(station.id);
        replace({ url: pageForStation(station.id) });
      },
    });
  },
});
