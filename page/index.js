import { paintHome } from "../utils/home-screen";
import { stationById } from "../utils/station";
import { getSelectedId } from "../utils/selection";
import { predictEvents } from "../utils/predict";
import { nowMs } from "../utils/clock";
import { createWidget, widget, align, text_style } from "@zos/ui";
import { screenSize } from "../utils/screen";

Page({
  build() {
    const station = stationById(getSelectedId());
    let events = [];
    try {
      events = predictEvents(station, nowMs());
    } catch (error) {
      const screen = screenSize();
      createWidget(widget.FILL_RECT, { x: 0, y: 0, w: screen.width, h: screen.height, color: 0x0c4a60 });
      createWidget(widget.TEXT, {
        x: 16,
        y: 120,
        w: screen.width - 32,
        h: 200,
        color: 0xffffff,
        text_size: 22,
        align_h: align.CENTER_H,
        text_style: text_style.WRAP,
        text: "Could not calculate tides for " + station.place + ". " + (error && error.message ? error.message : ""),
      });
      return;
    }
    paintHome(station, events);
  },
});
