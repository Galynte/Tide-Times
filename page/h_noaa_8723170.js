import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_8723170";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/8723170");
    paintHome(stationById("noaa/8723170"), EVENTS);
  },
});
