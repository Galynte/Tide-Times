import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_tokyo-ma15-jpn-jodc_jma";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/tokyo-ma15-jpn-jodc_jma");
    paintHome(stationById("ticon/tokyo-ma15-jpn-jodc_jma"), EVENTS);
  },
});
