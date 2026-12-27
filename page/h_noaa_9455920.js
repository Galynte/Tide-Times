import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_9455920";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/9455920");
    paintHome(stationById("noaa/9455920"), EVENTS);
  },
});
