import { createWidget, widget, align, text_style } from "@zos/ui";
import { replace } from "@zos/router";
import { paintHome } from "../utils/home-screen";
import { stationById } from "../utils/station";
import { beginLoad, finishLoad } from "../utils/selection";
import { predictEvents } from "../utils/predict";
import { nowMs } from "../utils/clock";
import { screenSize } from "../utils/screen";

function showMessage(text) {
  const screen = screenSize();
  createWidget(widget.FILL_RECT, { x: 0, y: 0, w: screen.width, h: screen.height, color: 0x0c4a60 });
  createWidget(widget.BUTTON, {
    x: 12,
    y: 70,
    w: screen.width - 24,
    h: 46,
    radius: 16,
    text: "Choose a city",
    text_size: 22,
    color: 0x083040,
    normal_color: 0xf4fbff,
    press_color: 0xd5eef6,
    click_func: () => {
      replace({ url: "page/places" });
    },
  });
  createWidget(widget.TEXT, {
    x: 16,
    y: 140,
    w: screen.width - 32,
    h: 220,
    color: 0xffffff,
    text_size: 22,
    align_h: align.CENTER_H,
    text_style: text_style.WRAP,
    text: text,
  });
}

Page({
  build() {
    const screen = screenSize();
    createWidget(widget.FILL_RECT, { x: 0, y: 0, w: screen.width, h: screen.height, color: 0x0c4a60 });
    try {
      const station = stationById(beginLoad());
      const events = predictEvents(station, nowMs());
      paintHome(station, events);
    } catch (error) {
      showMessage("Could not show tides. " + (error && error.message ? error.message : ""));
    }
    finishLoad();
  },
});
