import { createWidget, widget, align, text_style } from "@zos/ui";
import { replace } from "@zos/router";
import { screenSize } from "./screen";
import {
  curveLevel,
  formatClock,
  formatDay,
  formatHeight,
  formatUntil,
  nowMs,
  upcoming,
} from "./clock";

const HOUR = 3600000;
const WINDOW_MS = 16 * HOUR;
const LOOKBACK_MS = 2 * HOUR;

function label(width, y, h, size, color, text) {
  createWidget(widget.TEXT, {
    x: 12,
    y: y,
    w: width - 24,
    h: h,
    color: color,
    text_size: size,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text_style: text_style.WRAP,
    text: text,
  });
}

function levelAt(events, at) {
  if (events.length === 0) return 0;
  if (at <= events[0][0]) return events[0][2];
  for (let i = 0; i < events.length - 1; i++) {
    if (at >= events[i][0] && at <= events[i + 1][0]) {
      return curveLevel(events[i], events[i + 1], at);
    }
  }
  return events[events.length - 1][2];
}

function drawCurve(events, now, chartX, chartY, chartW, chartH) {
  const windowStart = now - LOOKBACK_MS;
  const windowEnd = windowStart + WINDOW_MS;
  let minH = levelAt(events, windowStart);
  let maxH = minH;
  const columns = 28;
  for (let i = 0; i <= columns; i++) {
    const level = levelAt(events, windowStart + ((windowEnd - windowStart) * i) / columns);
    if (level < minH) minH = level;
    if (level > maxH) maxH = level;
  }
  const pad = Math.max(8, Math.round((maxH - minH) * 0.12));
  minH -= pad;
  maxH += pad;

  const colW = Math.max(4, Math.floor((chartW - 16) / columns));
  for (let i = 0; i < columns; i++) {
    const at = windowStart + ((windowEnd - windowStart) * i) / (columns - 1);
    const level = levelAt(events, at);
    const top = chartY + 8 + Math.round(((maxH - level) / (maxH - minH)) * (chartH - 28));
    const bottom = chartY + chartH - 22;
    createWidget(widget.FILL_RECT, {
      x: chartX + 8 + i * colW,
      y: top,
      w: Math.max(3, colW - 1),
      h: Math.max(4, bottom - top),
      color: at < now ? 0x3d8eaa : 0x7ee7ff,
    });
  }

  let nowX = chartX + 8 + Math.round(((now - windowStart) / WINDOW_MS) * (chartW - 16));
  if (nowX < chartX + 4) nowX = chartX + 4;
  if (nowX > chartX + chartW - 8) nowX = chartX + chartW - 8;
  createWidget(widget.FILL_RECT, {
    x: nowX,
    y: chartY + 6,
    w: 4,
    h: chartH - 28,
    color: 0xffe08a,
  });
  createWidget(widget.TEXT, {
    x: Math.max(chartX + 4, Math.min(nowX - 16, chartX + chartW - 40)),
    y: chartY + chartH - 20,
    w: 36,
    h: 16,
    color: 0xffe08a,
    text_size: 12,
    align_h: align.CENTER_H,
    text: "Now",
  });
}

export function paintHome(station, events) {
  const screen = screenSize();
  const width = screen.width;
  const height = screen.height;

  createWidget(widget.FILL_RECT, {
    x: 0,
    y: 0,
    w: width,
    h: height,
    color: 0x0c4a60,
  });

  try {
    const now = nowMs();
    const nextEvents = upcoming(events, now, 4);
    const zone = station.zone;

    createWidget(widget.BUTTON, {
      x: 12,
      y: 70,
      w: width - 24,
      h: 46,
      radius: 16,
      text: station.place,
      text_size: 22,
      color: 0x083040,
      normal_color: 0xf4fbff,
      press_color: 0xd5eef6,
      click_func: () => {
        replace({ url: "page/places" });
      },
    });
    for (let row = 0; row < 5; row++) {
      createWidget(widget.FILL_RECT, {
        x: width - 34 + row,
        y: 88 + row * 2,
        w: 10 - row * 2,
        h: 2,
        color: 0x083040,
      });
    }

    if (nextEvents.length === 0) {
      label(width, 160, 90, 22, 0xffffff, "No later tides are stored for " + station.place + ".");
      return;
    }

    const next = nextEvents[0];
    const high = next[1] === 1;
    label(width, 124, 26, 18, high ? 0xffe08a : 0xd7f4ff, (high ? "NEXT HIGH  " : "NEXT LOW  ") + formatClock(next[0], zone));
    label(width, 152, 38, 28, 0xffffff, formatUntil(next[0], now));
    label(width, 190, 22, 16, 0xd7f4ff, formatHeight(next[2]) + "   " + formatDay(next[0], zone) + "   " + station.datum);

    const chartY = 218;
    const chartH = 118;
    const chartX = 12;
    const chartW = width - 24;
    createWidget(widget.FILL_RECT, {
      x: chartX,
      y: chartY,
      w: chartW,
      h: chartH,
      radius: 16,
      color: 0x083848,
    });
    drawCurve(events, now, chartX, chartY, chartW, chartH);

    let rowY = chartY + chartH + 10;
    const rowH = 32;
    for (let i = 1; i < nextEvents.length && rowY + rowH < height - 6; i++) {
      const tide = nextEvents[i];
      const isHigh = tide[1] === 1;
      createWidget(widget.TEXT, {
        x: 16,
        y: rowY,
        w: 70,
        h: rowH,
        color: isHigh ? 0xffe08a : 0xd7f4ff,
        text_size: 22,
        align_v: align.CENTER_V,
        text: isHigh ? "High" : "Low",
      });
      createWidget(widget.TEXT, {
        x: 90,
        y: rowY,
        w: width - 210,
        h: rowH,
        color: 0xffffff,
        text_size: 22,
        align_v: align.CENTER_V,
        text: formatClock(tide[0], zone),
      });
      createWidget(widget.TEXT, {
        x: width - 116,
        y: rowY,
        w: 100,
        h: rowH,
        color: 0xd7f4ff,
        text_size: 22,
        align_h: align.RIGHT,
        align_v: align.CENTER_V,
        text: formatHeight(tide[2]),
      });
      rowY += rowH;
    }
  } catch (error) {
    label(width, 140, 160, 22, 0xffffff, "Tide Times could not draw this screen.");
    label(width, 310, 70, 18, 0xffe08a, error && error.message ? error.message : "Unknown error");
  }
}
