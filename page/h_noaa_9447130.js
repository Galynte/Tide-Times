import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_9447130";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/9447130");
    paintHome(stationById("noaa/9447130"), EVENTS);
  },
});
