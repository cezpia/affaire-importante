/**
 * Salle 3, vue depuis le fond : le film passe à l'écran, il faut cliquer sur
 * la sortie de secours. Les textes sont dans TEXTES.salle.
 */

import { byId, h } from "../core/dom.js";

// Toutes les rangées sont identiques ; seule la distance change.
const SEATS_PER_SIDE = 6;
const ROW_COUNT = 7;
const ROW_SPACING = 0.25;   // écart de profondeur entre deux rangées (la plus proche est à 1)

// Position du projecteur, en fractions de la salle depuis le coin haut gauche
// (y = 0.15 : à 85 % de la hauteur en partant du bas)
const BEAM_SOURCE = { x: 0, y: 0.15 };

// Projection en perspective : une rangée à la profondeur z est à l'échelle 1/z
// (--s), ce qui règle sa taille et sa hauteur dans theater.css.
function buildRow(depthIndex) {
    const sides = [0, 1].map(function() {
        const seats = Array.from({ length: SEATS_PER_SIDE }, function() {
            return h("span", { class: "theater-seat" });
        });

        return h("span", { class: "theater-block" }, seats);
    });

    const row = h("div", { class: "theater-row" }, sides);

    row.style.setProperty("--s", (1 / (1 + depthIndex * ROW_SPACING)).toFixed(3));

    return row;
}

// De la rangée du fond à la plus proche : les proches recouvrent les autres
function buildRows() {
    return Array.from({ length: ROW_COUNT }, function(_, index) {
        return buildRow(ROW_COUNT - 1 - index);
    });
}

/**
 * @param {object} options
 * @param {() => void} options.onExit Appelé au clic sur la sortie de secours.
 */
export function createTheaterScene({ onExit }) {
    const screen = byId("theaterScreen");
    const movie = byId("theaterMovie");

    byId("theaterSeats").append(...buildRows());

    const beam = byId("theaterBeam");
    const stage = screen.querySelector(".theater-stage");

    // Le faisceau va du projecteur aux deux coins de l'image les plus écartés
    // vus depuis lui (haut-droit et bas-gauche), sans passer sur le film. Son
    // fondu vers les bords est un masque conique centré sur le projecteur.
    function aimBeam() {
        const width = stage.offsetWidth;

        if (!width) {
            return;   // salle masquée : rien à mesurer
        }

        // Coins de l'image, à 4px à l'intérieur du cadre noir
        const left = stage.offsetLeft - width / 2 + 4;
        const right = stage.offsetLeft + width / 2 - 4;
        const top = stage.offsetTop + 4;
        const bottom = stage.offsetTop + width * 9 / 16 - 4;

        const x = screen.clientWidth * BEAM_SOURCE.x;
        const y = screen.clientHeight * BEAM_SOURCE.y;

        // Angle CSS d'un point vu du projecteur (0 = vers le haut, sens horaire)
        function angle(toX, toY) {
            return Math.atan2(toX - x, y - toY);
        }

        const from = angle(right, top);

        beam.style.clipPath = `polygon(${x}px ${y}px, ${right}px ${top}px, ${left}px ${top}px, ${left}px ${bottom}px)`;
        beam.style.setProperty("--beam-x", x + "px");
        beam.style.setProperty("--beam-y", y + "px");
        beam.style.setProperty("--beam-from", from + "rad");
        beam.style.setProperty("--beam-span", (angle(left, bottom) - from) + "rad");
    }

    new ResizeObserver(aimBeam).observe(screen);

    byId("theaterExit").addEventListener("click", onExit);

    function open() {
        // Le gif n'est chargé qu'à la première visite de la salle
        if (!movie.getAttribute("src")) {
            movie.src = movie.dataset.src;
        }

        screen.classList.add("visible");
    }

    function close() {
        screen.classList.remove("visible");
    }

    return { open, close };
}
