import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/noaa_9410660";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("noaa/9410660");
    paintHome(stationById("noaa/9410660"), EVENTS);
  },
});
