import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_jakarta-161a-idn-uhslc_rq";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/jakarta-161a-idn-uhslc_rq");
    paintHome(stationById("ticon/jakarta-161a-idn-uhslc_rq"), EVENTS);
  },
});
