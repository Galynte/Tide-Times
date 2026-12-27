import { paintHome } from "../utils/home-screen";
import { NY_EVENTS } from "../data/new-york";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/8518750");
    paintHome(stationById("noaa/8518750"), NY_EVENTS);
  },
});
