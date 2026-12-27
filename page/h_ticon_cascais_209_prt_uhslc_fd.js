import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_cascais-209-prt-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/cascais-209-prt-uhslc_fd");
    paintHome(stationById("ticon/cascais-209-prt-uhslc_fd"), EVENTS);
  },
});
