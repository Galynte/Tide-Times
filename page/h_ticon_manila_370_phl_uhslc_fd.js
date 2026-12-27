import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_manila-370-phl-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/manila-370-phl-uhslc_fd");
    paintHome(stationById("ticon/manila-370-phl-uhslc_fd"), EVENTS);
  },
});
