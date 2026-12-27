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
  toggleUnits,
  upcoming,
  units,
} from "../utils/model";

const { width, height } = getDeviceInfo();
const time = new Time();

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

    const station = tideStation();
    const now = nowMs();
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

    add(createWidget(widget.BUTTON, {
      x: pad,
      y: top,
      w: width - pad * 2,
      h: 52,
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

    if (tableExpired(now)) {
      add(createWidget(widget.TEXT, {
        x: pad,
        y: top + 80,
        w: width - pad * 2,
        h: 160,
        color: 0xffffff,
        text_size: 22,
        align_h: align.CENTER_H,
        text_style: text_style.WRAP,
        text: "The tide table in this build has ended. Rebuild the app to refresh it.",
      }));
      return;
    }

    const nextEvents = upcoming(station, now, height >= 500 ? 5 : 3);
    if (nextEvents.length === 0) {
      add(createWidget(widget.TEXT, {
        x: pad,
        y: top + 80,
        w: width - pad * 2,
        h: 120,
        color: 0xffffff,
        text_size: 22,
        align_h: align.CENTER_H,
        text_style: text_style.WRAP,
        text: "No later tides are stored for this station.",
      }));
      return;
    }

    const next = nextEvents[0];
    const isHigh = next[1] === 1;
    const cardY = top + 60;
    const cardH = 148;
    add(createWidget(widget.FILL_RECT, {
      x: pad,
      y: cardY,
      w: width - pad * 2,
      h: cardH,
      radius: 20,
      color: 0x0e2a3d,
    }));
    add(createWidget(widget.TEXT, {
      x: pad + 12,
      y: cardY + 8,
      w: width - pad * 2 - 24,
      h: 26,
      color: isHigh ? 0x7ee0ff : 0x9eb6c9,
      text_size: 18,
      align_h: align.CENTER_H,
      text: isHigh ? "NEXT HIGH TIDE" : "NEXT LOW TIDE",
    }));
    add(createWidget(widget.TEXT, {
      x: pad + 12,
      y: cardY + 34,
      w: width - pad * 2 - 24,
      h: 46,
      color: 0xffffff,
      text_size: 36,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: formatClock(next[0], station.timezone),
    }));
    add(createWidget(widget.TEXT, {
      x: pad + 12,
      y: cardY + 82,
      w: width - pad * 2 - 24,
      h: 26,
      color: 0xd5e6f0,
      text_size: 18,
      align_h: align.CENTER_H,
      text: formatUntil(next[0], now) + "  ·  " + formatHeight(next[2]),
    }));
    add(createWidget(widget.TEXT, {
      x: pad + 12,
      y: cardY + 110,
      w: width - pad * 2 - 24,
      h: 26,
      color: 0x8fb0c4,
      text_size: 15,
      align_h: align.CENTER_H,
      text: formatDay(next[0], station.timezone) + "  ·  " + station.datum + "  ·  station time",
    }));

    let rowY = cardY + cardH + 8;
    const rowH = 30;
    const creditsY = height - 88;
    for (let i = 1; i < nextEvents.length && rowY + rowH <= creditsY; i++) {
      const event = nextEvents[i];
      const high = event[1] === 1;
      add(createWidget(widget.TEXT, {
        x: pad,
        y: rowY,
        w: 78,
        h: rowH,
        color: high ? 0x7ee0ff : 0x9eb6c9,
        text_size: 18,
        align_v: align.CENTER_V,
        text: high ? "High" : "Low",
      }));
      add(createWidget(widget.TEXT, {
        x: pad + 78,
        y: rowY,
        w: width - pad * 2 - 168,
        h: rowH,
        color: 0xffffff,
        text_size: 18,
        align_v: align.CENTER_V,
        text: formatDay(event[0], station.timezone) + "  " + formatClock(event[0], station.timezone),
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

    const buttonY = height - 58;
    const buttonW = Math.floor((width - pad * 2 - 12) / 3);
    const labels = [
      { text: "Places", url: "page/places" },
      { text: "3 days", url: "page/schedule" },
      { text: units() === "m" ? "Feet" : "Meters", action: "units" },
    ];
    for (let i = 0; i < labels.length; i++) {
      const item = labels[i];
      add(createWidget(widget.BUTTON, {
        x: pad + i * (buttonW + 6),
        y: buttonY,
        w: buttonW,
        h: 44,
        radius: 14,
        text: item.text,
        text_size: 18,
        color: 0xffffff,
        normal_color: 0x1a4d6e,
        press_color: 0x24648c,
        click_func: () => {
          if (item.action === "units") {
            toggleUnits();
            this.draw();
          } else {
            push({ url: item.url });
          }
        },
      }));
    }

    add(createWidget(widget.BUTTON, {
      x: pad,
      y: buttonY - 30,
      w: width - pad * 2,
      h: 26,
      text: "Not for navigation  ·  Credits",
      text_size: 14,
      color: 0x8fb0c4,
      normal_color: 0x071820,
      press_color: 0x12344c,
      click_func: () => {
        push({ url: "page/credits" });
      },
    }));
  },

  onDestroy() {
    this.state.widgets = [];
  },
});
