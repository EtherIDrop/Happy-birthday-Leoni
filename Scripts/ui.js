
export function unlockScroll(){

    document.body.style.overflowY = "auto";

    const arrow = document.getElementById("scrollArrow");

    arrow.classList.add("visible");

    arrow.addEventListener("click",()=>{

        document
        .getElementById("modelSection")
        .scrollIntoView({

            behavior:"smooth"

        });

    });

}