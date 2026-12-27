import { createWidget, widget, align, text_style } from "@zos/ui";
import { screenSize } from "../utils/screen";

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
    createWidget(widget.TEXT, {
      x: 16,
      y: 78,
      w: screen.width - 32,
      h: screen.height - 96,
      color: 0xffffff,
      text_size: 18,
      align_h: align.LEFT,
      text_style: text_style.WRAP,
      text: "Tide Times shows astronomical tide predictions on the watch.\n\nNew York uses the NOAA Battery gauge. Times are local to the harbor and are not for navigation.\n\nNOAA harmonics are public domain. Other harbors use the Slackwater / Open Waters database.",
    });
  },
});
