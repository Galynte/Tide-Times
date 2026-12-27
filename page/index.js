import { replace } from "@zos/router";
import { paintHome } from "../utils/home-screen";
import { NY_EVENTS } from "../data/new-york";
import { stationById } from "../utils/station";
import { getSelectedId } from "../utils/selection";
import { pageForStation } from "../utils/routes";

Page({
  build() {
    try {
      const saved = getSelectedId();
      if (saved !== "noaa/8518750") {
        replace({ url: pageForStation(saved) });
        return;
      }
    } catch (error) {}

    paintHome(stationById("noaa/8518750"), NY_EVENTS);
  },
});
