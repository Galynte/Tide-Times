import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_sheerness-she-gbr-cmems";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/sheerness-she-gbr-cmems");
    paintHome(stationById("ticon/sheerness-she-gbr-cmems"), EVENTS);
  },
});
