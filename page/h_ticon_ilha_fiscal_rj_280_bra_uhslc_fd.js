import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_ilha_fiscal_rj-280-bra-uhslc_fd";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/ilha_fiscal_rj-280-bra-uhslc_fd");
    paintHome(stationById("ticon/ilha_fiscal_rj-280-bra-uhslc_fd"), EVENTS);
  },
});
