import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_barcelonatg-bar-esp-cmems";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/barcelonatg-bar-esp-cmems");
    paintHome(stationById("ticon/barcelonatg-bar-esp-cmems"), EVENTS);
  },
});
