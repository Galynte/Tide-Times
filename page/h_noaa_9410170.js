import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_9410170";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/9410170");
    paintHome(stationById("noaa/9410170"), EVENTS);
  },
});
