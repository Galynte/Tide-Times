import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_8771450";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/8771450");
    paintHome(stationById("noaa/8771450"), EVENTS);
  },
});
