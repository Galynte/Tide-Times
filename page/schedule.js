import { createWidget, widget } from "@zos/ui";
import { getSelectedId } from "../utils/selection";
import { loadStationEvents } from "../utils/tide-file";
import { stationById } from "../utils/station";
import { screenSize } from "../utils/screen";
import { formatClock, formatDay, formatHeight, localParts, nowMs, upcoming } from "../utils/clock";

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

    const station = stationById(getSelectedId());
    const zone = station.timezone;
    const now = nowMs();
    const today = localParts(now, zone).date;
    const events = upcoming(loadStationEvents(station.id), now, 20);
    const rows = [];
    let lastDate = "";
    let dayCount = 0;
    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      const date = localParts(event[0], zone).date;
      if (date !== lastDate) {
        dayCount += 1;
        if (dayCount > 3) break;
        rows.push({
          name: date === today ? "Today" : formatDay(event[0], zone),
          meta: station.place,
        });
        lastDate = date;
      }
      rows.push({
        name: (event[1] === 1 ? "High  " : "Low   ") + formatClock(event[0], zone),
        meta: formatHeight(event[2]) + "  ·  " + station.datum,
      });
    }

    createWidget(widget.SCROLL_LIST, {
      x: 0,
      y: 68,
      w: screen.width,
      h: screen.height - 68,
      item_space: 6,
      item_config: [
        {
          type_id: 1,
          item_height: 64,
          item_bg_color: 0x145e78,
          item_bg_radius: 14,
          text_view: [
            { x: 16, y: 6, w: screen.width - 48, h: 30, key: "name", color: 0xffffff, text_size: 22 },
            { x: 16, y: 34, w: screen.width - 48, h: 22, key: "meta", color: 0xd7f4ff, text_size: 16 },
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
