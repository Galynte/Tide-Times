import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_hong_kong-329-hkg-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/hong_kong-329-hkg-uhslc_fd");
    paintHome(stationById("ticon/hong_kong-329-hkg-uhslc_fd"), EVENTS);
  },
});
