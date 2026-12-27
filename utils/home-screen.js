import { createWidget, widget, align, text_style, event, deleteWidget } from "@zos/ui";
import { push } from "@zos/router";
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
const MAX_LOOKBACK_MS = 12 * HOUR;
const DEFAULT_LOOKBACK_MS = 2 * HOUR;
const STEP_MS = 2 * HOUR;

const widgets = [];
let lookbackMs = DEFAULT_LOOKBACK_MS;
let touchX = 0;
let activeStation = null;
let activeEvents = null;
let openedStationId = "";

function remember(item) {
  widgets.push(item);
  return item;
}

function clearWidgets() {
  for (let i = 0; i < widgets.length; i++) {
    deleteWidget(widgets[i]);
  }
  widgets.length = 0;
}

function label(width, y, h, size, color, text) {
  return remember(createWidget(widget.TEXT, {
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
  }));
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

function clampLookback(value) {
  if (value < 0) return 0;
  if (value > MAX_LOOKBACK_MS) return MAX_LOOKBACK_MS;
  return value;
}

function watchSwipe(target) {
  target.addEventListener(event.CLICK_DOWN, (info) => {
    touchX = info.x;
  });
  target.addEventListener(event.CLICK_UP, (info) => {
    const dx = info.x - touchX;
    if (dx > 28) shiftChart(STEP_MS);
    if (dx < -28) shiftChart(-STEP_MS);
  });
}

function shiftChart(delta) {
  const next = clampLookback(lookbackMs + delta);
  if (next === lookbackMs) return;
  lookbackMs = next;
  paintHome(activeStation, activeEvents);
}

function drawCurve(events, now, chartX, chartY, chartW, chartH) {
  const windowStart = now - lookbackMs;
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
    const bar = remember(createWidget(widget.FILL_RECT, {
      x: chartX + 8 + i * colW,
      y: top,
      w: Math.max(3, colW - 1),
      h: Math.max(4, bottom - top),
      color: at < now ? 0x3d8eaa : 0x7ee7ff,
    }));
    watchSwipe(bar);
  }

  let nowX = chartX + 8 + Math.round(((now - windowStart) / WINDOW_MS) * (chartW - 16));
  if (nowX < chartX + 4) nowX = chartX + 4;
  if (nowX > chartX + chartW - 8) nowX = chartX + chartW - 8;
  remember(createWidget(widget.FILL_RECT, {
    x: nowX,
    y: chartY + 6,
    w: 4,
    h: chartH - 28,
    color: 0xffe08a,
  }));
  remember(createWidget(widget.TEXT, {
    x: Math.max(chartX + 4, Math.min(nowX - 16, chartX + chartW - 40)),
    y: chartY + chartH - 20,
    w: 36,
    h: 16,
    color: 0xffe08a,
    text_size: 12,
    align_h: align.CENTER_H,
    text: "Now",
  }));
}

export function paintHome(station, events) {
  if (openedStationId !== station.id) {
    lookbackMs = DEFAULT_LOOKBACK_MS;
    openedStationId = station.id;
  }
  activeStation = station;
  activeEvents = events;
  clearWidgets();

  const screen = screenSize();
  const width = screen.width;
  const height = screen.height;

  remember(createWidget(widget.FILL_RECT, {
    x: 0,
    y: 0,
    w: width,
    h: height,
    color: 0x0c4a60,
  }));

  try {
    const now = nowMs();
    const nextEvents = upcoming(events, now, 4);
    const zone = station.timezone;

    remember(createWidget(widget.BUTTON, {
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
        push({ url: "page/places" });
      },
    }));
    for (let row = 0; row < 5; row++) {
      remember(createWidget(widget.FILL_RECT, {
        x: width - 34 + row,
        y: 88 + row * 2,
        w: 10 - row * 2,
        h: 2,
        color: 0x083040,
      }));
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
    const chart = remember(createWidget(widget.FILL_RECT, {
      x: chartX,
      y: chartY,
      w: chartW,
      h: chartH,
      radius: 16,
      color: 0x083848,
    }));
    drawCurve(events, now, chartX, chartY, chartW, chartH);

    watchSwipe(chart);

    remember(createWidget(widget.BUTTON, {
      x: 12,
      y: chartY + chartH + 4,
      w: 54,
      h: 28,
      radius: 10,
      text: "Earlier",
      text_size: 14,
      color: 0xffffff,
      normal_color: 0x145e78,
      press_color: 0x1c7594,
      click_func: () => {
        shiftChart(STEP_MS);
      },
    }));
    remember(createWidget(widget.BUTTON, {
      x: width - 66,
      y: chartY + chartH + 4,
      w: 54,
      h: 28,
      radius: 10,
      text: "Later",
      text_size: 14,
      color: 0xffffff,
      normal_color: 0x145e78,
      press_color: 0x1c7594,
      click_func: () => {
        shiftChart(-STEP_MS);
      },
    }));

    let rowY = chartY + chartH + 36;
    for (let i = 1; i < nextEvents.length && rowY + 24 < height - 6; i++) {
      const tide = nextEvents[i];
      const isHigh = tide[1] === 1;
      remember(createWidget(widget.TEXT, {
        x: 16,
        y: rowY,
        w: 64,
        h: 24,
        color: isHigh ? 0xffe08a : 0xd7f4ff,
        text_size: 18,
        align_v: align.CENTER_V,
        text: isHigh ? "High" : "Low",
      }));
      remember(createWidget(widget.TEXT, {
        x: 84,
        y: rowY,
        w: width - 190,
        h: 24,
        color: 0xffffff,
        text_size: 18,
        align_v: align.CENTER_V,
        text: formatClock(tide[0], zone),
      }));
      remember(createWidget(widget.TEXT, {
        x: width - 110,
        y: rowY,
        w: 94,
        h: 24,
        color: 0xd7f4ff,
        text_size: 18,
        align_h: align.RIGHT,
        align_v: align.CENTER_V,
        text: formatHeight(tide[2]),
      }));
      rowY += 24;
    }
  } catch (error) {
    label(width, 140, 160, 22, 0xffffff, "Tide Times could not draw this screen.");
    label(width, 310, 70, 18, 0xffe08a, error && error.message ? error.message : "Unknown error");
  }
}
