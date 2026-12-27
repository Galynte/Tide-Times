import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_fremantle-62230-aus-bom";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/fremantle-62230-aus-bom");
    paintHome(stationById("ticon/fremantle-62230-aus-bom"), EVENTS);
  },
});
