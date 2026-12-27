import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_dublin_port-dub-irl-mi_c";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/dublin_port-dub-irl-mi_c");
    paintHome(stationById("ticon/dublin_port-dub-irl-mi_c"), EVENTS);
  },
});
