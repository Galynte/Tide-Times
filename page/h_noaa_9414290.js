import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_9414290";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/9414290");
    paintHome(stationById("noaa/9414290"), EVENTS);
  },
});
