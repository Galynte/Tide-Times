import { createWidget, widget, align, text_style } from "@zos/ui";
import { push } from "@zos/router";
import { getSelectedId } from "../utils/selection";
import { loadStationEvents } from "../utils/tide-file";
import { stationById, stationButtonLabel } from "../utils/station";
import { screenSize } from "../utils/screen";
import {
  curveLevel,
  formatClock,
  formatDay,
  formatHeight,
  formatUntil,
  nowMs,
  upcoming,
} from "../utils/clock";

Page({
  build() {
    const screen = screenSize();
    this.width = screen.width;
    this.height = screen.height;

    createWidget(widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: this.width,
      h: this.height,
      color: 0x0c4a60,
    });

    try {
      this.drawHome();
    } catch (error) {
      this.label(140, 160, 22, 0xffffff, "Tide Times could not draw this screen.");
      this.label(310, 70, 18, 0xffe08a, error && error.message ? error.message : "Unknown error");
    }
  },

  label(y, h, size, color, text) {
    createWidget(widget.TEXT, {
      x: 12,
      y: y,
      w: this.width - 24,
      h: h,
      color: color,
      text_size: size,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text_style: text_style.WRAP,
      text: text,
    });
  },

  drawHome() {
    const station = stationById(getSelectedId());
    const events = loadStationEvents(station.id);
    const now = nowMs();
    const nextEvents = upcoming(events, now, 4);
    const zone = station.timezone;

    createWidget(widget.BUTTON, {
      x: 12,
      y: 70,
      w: this.width - 24,
      h: 46,
      radius: 16,
      text: station.place + "  ▾",
      text_size: 22,
      color: 0x083040,
      normal_color: 0xf4fbff,
      press_color: 0xd5eef6,
      click_func: () => {
        push({ url: "page/places" });
      },
    });

    if (nextEvents.length === 0) {
      this.label(160, 90, 22, 0xffffff, "No tide data is stored for " + stationButtonLabel(station) + ".");
      return;
    }

    const next = nextEvents[0];
    const high = next[1] === 1;
    this.label(124, 26, 18, high ? 0xffe08a : 0xd7f4ff, (high ? "NEXT HIGH  " : "NEXT LOW  ") + formatClock(next[0], zone));
    this.label(152, 38, 28, 0xffffff, formatUntil(next[0], now));
    this.label(190, 22, 16, 0xd7f4ff, formatHeight(next[2]) + "   " + formatDay(next[0], zone) + "   " + station.datum);

    const chartY = 218;
    const chartH = 118;
    const chartX = 12;
    const chartW = this.width - 24;
    createWidget(widget.FILL_RECT, {
      x: chartX,
      y: chartY,
      w: chartW,
      h: chartH,
      radius: 16,
      color: 0x083848,
    });
    this.drawCurve(events, now, chartX, chartY, chartW, chartH);

    let rowY = chartY + chartH + 6;
    for (let i = 1; i < nextEvents.length && rowY + 26 < this.height - 8; i++) {
      const event = nextEvents[i];
      const isHigh = event[1] === 1;
      createWidget(widget.TEXT, {
        x: 16,
        y: rowY,
        w: 64,
        h: 26,
        color: isHigh ? 0xffe08a : 0xd7f4ff,
        text_size: 18,
        align_v: align.CENTER_V,
        text: isHigh ? "High" : "Low",
      });
      createWidget(widget.TEXT, {
        x: 84,
        y: rowY,
        w: this.width - 190,
        h: 26,
        color: 0xffffff,
        text_size: 18,
        align_v: align.CENTER_V,
        text: formatClock(event[0], zone),
      });
      createWidget(widget.TEXT, {
        x: this.width - 110,
        y: rowY,
        w: 94,
        h: 26,
        color: 0xd7f4ff,
        text_size: 18,
        align_h: align.RIGHT,
        align_v: align.CENTER_V,
        text: formatHeight(event[2]),
      });
      rowY += 26;
    }
  },

  drawCurve(events, now, chartX, chartY, chartW, chartH) {
    let index = 0;
    while (index < events.length && events[index][0] < now) index++;
    const startIndex = index > 0 ? index - 1 : 0;
    const windowEvents = [];
    for (let i = startIndex; i < events.length && windowEvents.length < 5; i++) {
      windowEvents.push(events[i]);
    }
    if (windowEvents.length < 2) return;

    let minH = windowEvents[0][2];
    let maxH = windowEvents[0][2];
    for (let i = 1; i < windowEvents.length; i++) {
      if (windowEvents[i][2] < minH) minH = windowEvents[i][2];
      if (windowEvents[i][2] > maxH) maxH = windowEvents[i][2];
    }
    const pad = Math.max(8, Math.round((maxH - minH) * 0.12));
    minH -= pad;
    maxH += pad;

    const t0 = windowEvents[0][0];
    const t1 = windowEvents[windowEvents.length - 1][0];
    const columns = 26;
    const colW = Math.max(4, Math.floor((chartW - 16) / columns));
    for (let i = 0; i < columns; i++) {
      const at = t0 + ((t1 - t0) * i) / (columns - 1);
      let level = windowEvents[0][2];
      for (let e = 0; e < windowEvents.length - 1; e++) {
        if (at >= windowEvents[e][0] && at <= windowEvents[e + 1][0]) {
          level = curveLevel(windowEvents[e], windowEvents[e + 1], at);
          break;
        }
      }
      const top = chartY + 8 + Math.round(((maxH - level) / (maxH - minH)) * (chartH - 24));
      const bottom = chartY + chartH - 8;
      createWidget(widget.FILL_RECT, {
        x: chartX + 8 + i * colW,
        y: top,
        w: Math.max(3, colW - 1),
        h: Math.max(4, bottom - top),
        color: 0x7ee7ff,
      });
    }
  },
});
