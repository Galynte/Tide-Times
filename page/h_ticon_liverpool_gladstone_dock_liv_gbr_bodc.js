import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_liverpool_gladstone_dock-liv-gbr-bodc";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/liverpool_gladstone_dock-liv-gbr-bodc");
    paintHome(stationById("ticon/liverpool_gladstone_dock-liv-gbr-bodc"), EVENTS);
  },
});
