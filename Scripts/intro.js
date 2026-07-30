import { startMovie } from "./movie.js";
import { fadeFog } from "./atmosphere.js";
import { CONFIG } from "./config.js";
import { unlockScroll } from "./ui.js";
let started = false;

export function initIntro() {

    const button = document.getElementById("startButton");

    button.addEventListener("click", () => {

        if(started) return;

        started = true;

        startStory();

    });

}
function startStory() {

    console.log("Начинаем сказку");

    fadeFog();

    const intro = document.getElementById("intro");
    intro.style.opacity = "0";

    const audio = document.getElementById("storyAudio");
    audio.volume = CONFIG.AUDIO_VOLUME;
    audio.play();

    // Запуск видео
    setTimeout(() => {

        startMovie();

    }, CONFIG.MOVIE_DELAY);

    // Разрешить прокрутку и показать стрелку
    setTimeout(() => {

        unlockScroll();

    }, CONFIG.SCROLL_UNLOCK_DELAY);

}