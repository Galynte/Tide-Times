import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_8665530";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/8665530");
    paintHome(stationById("noaa/8665530"), EVENTS);
  },
});
