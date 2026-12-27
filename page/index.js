import { createWidget, widget, align, text_style } from "@zos/ui";
import { push } from "@zos/router";
import { NY_EVENTS } from "../data/new-york";
import { STATIONS } from "../data/stations";
import { getSelectedId } from "../utils/selection";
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

const ZONE = "America/New_York";

function stationName(id) {
  for (let i = 0; i < STATIONS.length; i++) {
    if (STATIONS[i].id === id) return STATIONS[i].place;
  }
  return "New York";
}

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
    const selected = getSelectedId();
    const showingOther = selected !== "noaa/8518750";
    const now = nowMs();
    const nextEvents = upcoming(NY_EVENTS, now, 4);

    createWidget(widget.BUTTON, {
      x: 12,
      y: 70,
      w: this.width - 24,
      h: 46,
      radius: 16,
      text: (showingOther ? stationName(selected) : "New York") + "  ▾",
      text_size: 22,
      color: 0x083040,
      normal_color: 0xf4fbff,
      press_color: 0xd5eef6,
      click_func: () => {
        push({ url: "page/places" });
      },
    });

    if (showingOther) {
      this.label(120, 28, 15, 0xffe08a, "Showing New York tides in this build");
    }

    if (nextEvents.length === 0) {
      this.label(180, 80, 22, 0xffffff, "No later New York tides are stored.");
      return;
    }

    const next = nextEvents[0];
    const high = next[1] === 1;
    const headY = showingOther ? 150 : 124;
    this.label(headY, 26, 18, high ? 0xffe08a : 0xd7f4ff, (high ? "NEXT HIGH  " : "NEXT LOW  ") + formatClock(next[0], ZONE));
    this.label(headY + 28, 38, 28, 0xffffff, formatUntil(next[0], now));
    this.label(headY + 66, 22, 16, 0xd7f4ff, formatHeight(next[2]) + "   " + formatDay(next[0], ZONE));

    const chartY = headY + 94;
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
    this.drawCurve(NY_EVENTS, now, chartX, chartY, chartW, chartH);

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
        text: formatClock(event[0], ZONE),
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
