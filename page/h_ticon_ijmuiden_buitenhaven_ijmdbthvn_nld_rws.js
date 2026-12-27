import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_ijmuiden_buitenhaven-ijmdbthvn-nld-rws";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/ijmuiden_buitenhaven-ijmdbthvn-nld-rws");
    paintHome(stationById("ticon/ijmuiden_buitenhaven-ijmdbthvn-nld-rws"), EVENTS);
  },
});
