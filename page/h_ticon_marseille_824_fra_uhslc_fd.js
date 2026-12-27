import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_marseille-824-fra-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/marseille-824-fra-uhslc_fd");
    paintHome(stationById("ticon/marseille-824-fra-uhslc_fd"), EVENTS);
  },
});
