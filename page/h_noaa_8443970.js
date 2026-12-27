import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_8443970";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/8443970");
    paintHome(stationById("noaa/8443970"), EVENTS);
  },
});
