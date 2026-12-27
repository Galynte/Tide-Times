import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_valparaiso-081-chl-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/valparaiso-081-chl-uhslc_fd");
    paintHome(stationById("ticon/valparaiso-081-chl-uhslc_fd"), EVENTS);
  },
});
