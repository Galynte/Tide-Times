import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_halifax-275-can-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/halifax-275-can-uhslc_fd");
    paintHome(stationById("ticon/halifax-275-can-uhslc_fd"), EVENTS);
  },
});
