import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_cape_town-704-zaf-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/cape_town-704-zaf-uhslc_fd");
    paintHome(stationById("ticon/cape_town-704-zaf-uhslc_fd"), EVENTS);
  },
});
