import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_melbourne_williamstown-60780-aus-bom";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/melbourne_williamstown-60780-aus-bom");
    paintHome(stationById("ticon/melbourne_williamstown-60780-aus-bom"), EVENTS);
  },
});
