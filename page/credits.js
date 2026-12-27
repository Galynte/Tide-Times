import { createWidget, widget, align, text_style, updateStatusBarTitle } from "@zos/ui";
import { getDeviceInfo } from "@zos/device";
import { selectedStation } from "../utils/catalog";

const { width, height } = getDeviceInfo();

Page({
  build() {
    updateStatusBarTitle("Credits");
    const station = selectedStation();
    const container = createWidget(widget.VIEW_CONTAINER, {
      x: 0,
      y: 68,
      w: width,
      h: height - 68,
    });
    const text = [
      "Tide Times works on the watch with no phone connection after it is installed.",
      "",
      "Times are astronomical predictions for the selected tide gauge. Weather, rivers, and storm surge can change the real water level.",
      "",
      "Do not use these times for navigation or any safety decision.",
      "",
      "Current station: " + station.place,
      station.attribution,
      "License: " + station.license,
      "",
      "Harmonic predictions use the Slackwater engine and the Slackwater / Open Waters station database. US stations use NOAA public-domain harmonics. Other stations are credited above.",
      "",
      "Location names also use GeoNames, OpenStreetMap, and Marine Regions.",
      "",
      "London and Barcelona gauges are licensed for non-commercial use.",
    ].join("\n");

    container.createWidget(widget.TEXT, {
      x: 16,
      y: 8,
      w: width - 32,
      h: 720,
      color: 0xffffff,
      text_size: 18,
      align_h: align.LEFT,
      text_style: text_style.WRAP,
      text: text,
    });
  },
});
