import { paintHome } from "../utils/home-screen";
import { EVENTS } from "../data/harbor/ticon_southampton-sou-gbr-da_idh";
import { stationById } from "../utils/station";
import { setSelectedId } from "../utils/selection";

Page({
  build() {
    setSelectedId("ticon/southampton-sou-gbr-da_idh");
    paintHome(stationById("ticon/southampton-sou-gbr-da_idh"), EVENTS);
  },
});
