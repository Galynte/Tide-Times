import { createWidget, widget, updateStatusBarTitle } from "@zos/ui";
import { getDeviceInfo } from "@zos/device";
import {
  formatClock,
  formatDay,
  formatHeight,
  localParts,
  nowMs,
  tideStation,
  upcoming,
} from "../utils/model";

const { width, height } = getDeviceInfo();

Page({
  build() {
    updateStatusBarTitle("3 days");
    const station = tideStation();
    const now = nowMs();
    const today = localParts(now, station.timezone).date;
    const events = upcoming(station, now, 20);
    const rows = [];
    let lastDate = "";
    let dayCount = 0;
    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      const date = localParts(event[0], station.timezone).date;
      if (date !== lastDate) {
        dayCount += 1;
        if (dayCount > 3) break;
      }
      if (date !== lastDate) {
        rows.push({
          name: date === today ? "Today" : formatDay(event[0], station.timezone),
          meta: station.place,
        });
        lastDate = date;
      }
      rows.push({
        name: (event[1] === 1 ? "High  " : "Low   ") + formatClock(event[0], station.timezone),
        meta: formatHeight(event[2]) + "  ·  " + station.datum,
      });
    }

    createWidget(widget.SCROLL_LIST, {
      x: 0,
      y: 68,
      w: width,
      h: height - 68,
      item_space: 6,
      item_config: [
        {
          type_id: 1,
          item_height: 64,
          item_bg_color: 0x12344c,
          item_bg_radius: 14,
          text_view: [
            { x: 16, y: 6, w: width - 48, h: 30, key: "name", color: 0xffffff, text_size: 22 },
            { x: 16, y: 34, w: width - 48, h: 22, key: "meta", color: 0x9ec4d8, text_size: 16 },
          ],
          text_view_count: 2,
        },
      ],
      item_config_count: 1,
      data_array: rows,
      data_count: rows.length,
    });
  },
});
