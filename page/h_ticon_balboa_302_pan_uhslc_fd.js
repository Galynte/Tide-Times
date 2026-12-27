import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_balboa-302-pan-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/balboa-302-pan-uhslc_fd");
    paintHome(stationById("ticon/balboa-302-pan-uhslc_fd"), EVENTS);
  },
});
