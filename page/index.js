import { createWidget, widget, align, text_style, deleteWidget, updateStatusBarTitle } from "@zos/ui";
import { getDeviceInfo } from "@zos/device";
import { push } from "@zos/router";
import { Time } from "@zos/sensor";
import {
  formatClock,
  formatDay,
  formatHeight,
  formatUntil,
  nowMs,
  stationLabel,
  tableExpired,
  tideStation,
  upcoming,
} from "../utils/model";

const { width, height } = getDeviceInfo();
const time = new Time();

function curveHeight(start, end, at) {
  const span = end[0] - start[0];
  if (span <= 0) return end[2];
  const progress = (at - start[0]) / span;
  const wave = (1 - Math.cos(Math.PI * progress)) / 2;
  return start[2] + (end[2] - start[2]) * wave;
}

function drawCurve(canvas, station, now, chartW, chartH) {
  const events = station.events;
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
  const padH = Math.max(8, Math.round((maxH - minH) * 0.15));
  minH -= padH;
  maxH += padH;

  const t0 = windowEvents[0][0];
  const t1 = windowEvents[windowEvents.length - 1][0];
  const samples = 36;
  let prev = null;
  canvas.setPaint({ color: 0x7ee0ff, line_width: 3 });
  for (let i = 0; i <= samples; i++) {
    const at = t0 + ((t1 - t0) * i) / samples;
    let level = windowEvents[0][2];
    for (let e = 0; e < windowEvents.length - 1; e++) {
      if (at >= windowEvents[e][0] && at <= windowEvents[e + 1][0]) {
        level = curveHeight(windowEvents[e], windowEvents[e + 1], at);
        break;
      }
    }
    const x = Math.round((i / samples) * (chartW - 8)) + 4;
    const y = Math.round(((maxH - level) / (maxH - minH)) * (chartH - 16)) + 8;
    if (prev) {
      canvas.drawLine({ x1: prev.x, y1: prev.y, x2: x, y2: y, color: 0x7ee0ff });
    }
    prev = { x, y };
  }

  for (let i = 0; i < windowEvents.length; i++) {
    const event = windowEvents[i];
    const x = Math.round(((event[0] - t0) / (t1 - t0)) * (chartW - 8)) + 4;
    const y = Math.round(((maxH - event[2]) / (maxH - minH)) * (chartH - 16)) + 8;
    canvas.drawCircle({
      center_x: x,
      center_y: y,
      radius: 4,
      color: event[1] === 1 ? 0x7ee0ff : 0x9eb6c9,
    });
  }
}

Page({
  state: {
    widgets: [],
  },

  build() {
    updateStatusBarTitle("Tide Times");
    try {
      this.draw();
      time.onPerMinute(() => {
        this.draw();
      });
    } catch (error) {
      createWidget(widget.TEXT, {
        x: 16,
        y: 80,
        w: width - 32,
        h: 220,
        color: 0xffffff,
        text_size: 20,
        text_style: text_style.WRAP,
        text: "Tide Times could not start. " + (error && error.message ? error.message : "Unknown error"),
      });
    }
  },

  draw() {
    for (let i = 0; i < this.state.widgets.length; i++) {
      deleteWidget(this.state.widgets[i]);
    }
    this.state.widgets = [];

    const pad = 16;
    const top = 72;
    const add = (item) => {
      this.state.widgets.push(item);
      return item;
    };

    add(createWidget(widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: width,
      h: height,
      color: 0x071820,
    }));

    const station = tideStation();
    const now = nowMs();

    add(createWidget(widget.BUTTON, {
      x: pad,
      y: top,
      w: width - pad * 2,
      h: 48,
      radius: 16,
      text: stationLabel(station) + "  ▾",
      text_size: 22,
      color: 0xffffff,
      normal_color: 0x12344c,
      press_color: 0x1c4c6c,
      click_func: () => {
        push({ url: "page/places" });
      },
    }));

    if (tableExpired(now) || station.events.length === 0) {
      add(createWidget(widget.TEXT, {
        x: pad,
        y: top + 70,
        w: width - pad * 2,
        h: 140,
        color: 0xffffff,
        text_size: 22,
        align_h: align.CENTER_H,
        text_style: text_style.WRAP,
        text: station.events.length === 0 ? "No tide data is stored for this harbor." : "The tide table in this build has ended.",
      }));
      return;
    }

    const nextEvents = upcoming(station, now, 4);
    if (nextEvents.length === 0) {
      add(createWidget(widget.TEXT, {
        x: pad,
        y: top + 70,
        w: width - pad * 2,
        h: 100,
        color: 0xffffff,
        text_size: 22,
        align_h: align.CENTER_H,
        text_style: text_style.WRAP,
        text: "No later tides are stored for this harbor.",
      }));
      return;
    }

    const next = nextEvents[0];
    const isHigh = next[1] === 1;
    add(createWidget(widget.TEXT, {
      x: pad,
      y: top + 56,
      w: width - pad * 2,
      h: 28,
      color: isHigh ? 0x7ee0ff : 0x9eb6c9,
      text_size: 18,
      align_h: align.CENTER_H,
      text: (isHigh ? "NEXT HIGH  " : "NEXT LOW  ") + formatClock(next[0], station.timezone),
    }));
    add(createWidget(widget.TEXT, {
      x: pad,
      y: top + 84,
      w: width - pad * 2,
      h: 42,
      color: 0xffffff,
      text_size: 32,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: formatUntil(next[0], now),
    }));
    add(createWidget(widget.TEXT, {
      x: pad,
      y: top + 126,
      w: width - pad * 2,
      h: 24,
      color: 0xd5e6f0,
      text_size: 16,
      align_h: align.CENTER_H,
      text: formatHeight(next[2]) + "  ·  " + formatDay(next[0], station.timezone) + "  ·  " + station.datum,
    }));

    const chartY = top + 156;
    const chartH = 132;
    const chartW = width - pad * 2;
    add(createWidget(widget.FILL_RECT, {
      x: pad,
      y: chartY,
      w: chartW,
      h: chartH,
      radius: 16,
      color: 0x0e2a3d,
    }));
    const canvas = add(createWidget(widget.CANVAS, {
      x: pad,
      y: chartY,
      w: chartW,
      h: chartH,
    }));
    drawCurve(canvas, station, now, chartW, chartH);

    let rowY = chartY + chartH + 8;
    const rowH = 28;
    for (let i = 1; i < nextEvents.length && rowY + rowH < height - 16; i++) {
      const event = nextEvents[i];
      const high = event[1] === 1;
      add(createWidget(widget.TEXT, {
        x: pad,
        y: rowY,
        w: 70,
        h: rowH,
        color: high ? 0x7ee0ff : 0x9eb6c9,
        text_size: 18,
        align_v: align.CENTER_V,
        text: high ? "High" : "Low",
      }));
      add(createWidget(widget.TEXT, {
        x: pad + 70,
        y: rowY,
        w: width - pad * 2 - 160,
        h: rowH,
        color: 0xffffff,
        text_size: 18,
        align_v: align.CENTER_V,
        text: formatClock(event[0], station.timezone),
      }));
      add(createWidget(widget.TEXT, {
        x: width - pad - 90,
        y: rowY,
        w: 90,
        h: rowH,
        color: 0xd5e6f0,
        text_size: 18,
        align_h: align.RIGHT,
        align_v: align.CENTER_V,
        text: formatHeight(event[2]),
      }));
      rowY += rowH;
    }
  },

  onDestroy() {
    this.state.widgets = [];
  },
});
