import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_victoria_dock-337a-sgp-uhslc_rq";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/victoria_dock-337a-sgp-uhslc_rq");
    paintHome(stationById("ticon/victoria_dock-337a-sgp-uhslc_rq"), EVENTS);
  },
});
