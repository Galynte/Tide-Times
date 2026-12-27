import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_reykjavik-reyk-isl-icg";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/reykjavik-reyk-isl-icg");
    paintHome(stationById("ticon/reykjavik-reyk-isl-icg"), EVENTS);
  },
});
