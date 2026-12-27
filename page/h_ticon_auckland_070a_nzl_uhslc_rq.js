import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_auckland-070a-nzl-uhslc_rq";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/auckland-070a-nzl-uhslc_rq");
    paintHome(stationById("ticon/auckland-070a-nzl-uhslc_rq"), EVENTS);
  },
});
