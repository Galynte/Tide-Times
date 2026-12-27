import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_karachi-147-pak-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/karachi-147-pak-uhslc_fd");
    paintHome(stationById("ticon/karachi-147-pak-uhslc_fd"), EVENTS);
  },
});
