import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_buenos_aires-285a-arg-uhslc_rq";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/buenos_aires-285a-arg-uhslc_rq");
    paintHome(stationById("ticon/buenos_aires-285a-arg-uhslc_rq"), EVENTS);
  },
});
