/**
 * Échelle du jeu.
 *
 * Sur grand écran, tout le jeu (textes, formes, fenêtres) est agrandi via
 * `zoom`, jusqu'à 2,2x. Sur petit écran, taille normale. Le cadre garde la
 * taille de la fenêtre une fois agrandi.
 */

const BASE_WIDTH = 1200;
const BASE_HEIGHT = 750;
const MAX_SCALE = 2.2;

export function initScale() {
    const game = document.querySelector(".game");

    function applyScale() {
        const ratio = Math.min(window.innerWidth / BASE_WIDTH, window.innerHeight / BASE_HEIGHT);
        const scale = Math.min(MAX_SCALE, Math.max(1, ratio));

        if (scale === 1) {
            // Petit écran : on laisse le CSS gérer la taille
            game.style.zoom = "";
            game.style.width = "";
            game.style.height = "";
            return;
        }

        game.style.zoom = scale;
        game.style.width = (window.innerWidth / scale) + "px";
        game.style.height = (window.innerHeight / scale) + "px";
    }

    window.addEventListener("resize", applyScale);
    applyScale();

    // Le jeu est caché par le CSS (.game) jusqu'ici : on l'affiche une fois
    // l'échelle appliquée et les polices prêtes, pour éviter tout sursaut au chargement.
    function reveal() {
        requestAnimationFrame(function() {
            game.classList.add("is-ready");
        });
    }

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(reveal);
    } else {
        reveal();
    }
}
