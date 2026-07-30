
import { initIntro } from "./intro.js";
import { initMovie } from "./movie.js";
import { initAtmosphere } from "./atmosphere.js";
import { initModel } from "./model.js";

initAtmosphere();
initIntro();
initMovie();
initModel();

document.body.style.overflowY = "hidden";