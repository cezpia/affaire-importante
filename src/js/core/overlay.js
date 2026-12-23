/**
 * Les écrans de choix (reprise, chapitres) : leur fond reste opaque pendant les
 * fondus, pour ne jamais laisser voir le jeu à moitié préparé derrière.
 * À l'ouverture seul le contenu apparaît en fondu ; à la fermeture le fond
 * attend que la scène suivante soit en place, puis s'efface (chapter-screens.css).
 */

export function showOverlay(screen) {
    screen.classList.remove("is-leaving");
    screen.classList.add("visible");
}

export function hideOverlay(screen) {
    if (screen.classList.contains("visible")) {
        coverOverlay(screen);
    }
}

/** Couvre le jeu puis s'efface, même si l'écran n'était pas ouvert. */
export function coverOverlay(screen) {
    screen.classList.remove("visible");
    screen.classList.add("is-leaving");

    screen.addEventListener("animationend", function done(event) {
        if (event.target === screen) {
            screen.classList.remove("is-leaving");
            screen.removeEventListener("animationend", done);
        }
    });
}
