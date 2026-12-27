import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_vancouver_bc-7735-can-meds";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/vancouver_bc-7735-can-meds");
    paintHome(stationById("ticon/vancouver_bc-7735-can-meds"), EVENTS);
  },
});
