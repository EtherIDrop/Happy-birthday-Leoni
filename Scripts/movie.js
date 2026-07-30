export function initMovie() {

    const video = document.getElementById("storyVideo");

    video.pause();

}

export function startMovie() {

    console.log("Видео началось");

    const movie = document.getElementById("movie");
    const video = document.getElementById("storyVideo");

    movie.style.opacity = "1";

    video.play();

}