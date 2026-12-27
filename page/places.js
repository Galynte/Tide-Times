import { createWidget, widget, updateStatusBarTitle } from "@zos/ui";
import { getDeviceInfo } from "@zos/device";
import { replace } from "@zos/router";
import { selectedStation, setSelectedStation, stationLabel, stations } from "../utils/catalog";

const { width, height } = getDeviceInfo();

Page({
  build() {
    updateStatusBarTitle("Places");
    try {
      this.draw();
    } catch (error) {
      createWidget(widget.TEXT, {
        x: 16,
        y: 80,
        w: width - 32,
        h: 160,
        color: 0xffffff,
        text_size: 20,
        text: "Could not open the city list.",
      });
    }
  },

  draw() {
    const current = selectedStation();
    const rows = stations().map((station) => {
      return {
        name: stationLabel(station),
        meta: station.region + (station.id === current.id ? "  ·  selected" : ""),
      };
    });

    createWidget(widget.SCROLL_LIST, {
      x: 0,
      y: 68,
      w: width,
      h: height - 68,
      item_space: 8,
      item_config: [
        {
          type_id: 1,
          item_height: 72,
          item_bg_color: 0x12344c,
          item_bg_radius: 16,
          text_view: [
            { x: 16, y: 8, w: width - 48, h: 32, key: "name", color: 0xffffff, text_size: 22 },
            { x: 16, y: 40, w: width - 48, h: 24, key: "meta", color: 0x9ec4d8, text_size: 16 },
          ],
          text_view_count: 2,
        },
      ],
      item_config_count: 1,
      data_array: rows,
      data_count: rows.length,
      item_click_func: (list, index) => {
        setSelectedStation(stations()[index].id);
        replace({ url: "page/index" });
      },
    });
  },
});
