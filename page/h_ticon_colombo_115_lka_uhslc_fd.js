import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_colombo-115-lka-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/colombo-115-lka-uhslc_fd");
    paintHome(stationById("ticon/colombo-115-lka-uhslc_fd"), EVENTS);
  },
});
