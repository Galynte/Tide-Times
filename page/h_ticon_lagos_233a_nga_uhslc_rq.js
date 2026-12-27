import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_lagos-233a-nga-uhslc_rq";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/lagos-233a-nga-uhslc_rq");
    paintHome(stationById("ticon/lagos-233a-nga-uhslc_rq"), EVENTS);
  },
});
