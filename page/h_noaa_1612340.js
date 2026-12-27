import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_1612340";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/1612340");
    paintHome(stationById("noaa/1612340"), EVENTS);
  },
});
