import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_fort_denison-333-aus-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/fort_denison-333-aus-uhslc_fd");
    paintHome(stationById("ticon/fort_denison-333-aus-uhslc_fd"), EVENTS);
  },
});
