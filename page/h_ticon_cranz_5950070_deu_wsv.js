import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_cranz-5950070-deu-wsv";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/cranz-5950070-deu-wsv");
    paintHome(stationById("ticon/cranz-5950070-deu-wsv"), EVENTS);
  },
});
