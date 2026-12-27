import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/kartverket_OSL";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("kartverket/OSL");
    paintHome(stationById("kartverket/OSL"), EVENTS);
  },
});
