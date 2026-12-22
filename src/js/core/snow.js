/**
 * Neige : des flocons tombent dans chaque zone `.snow` (intro et fenêtre de
 * l'appartement). Ils sont créés une seule fois, avec des positions, tailles
 * et délais aléatoires pour un effet naturel ; l'animation est faite en CSS.
 */

const DEFAULT_FLAKE_COUNT = 70;
const BIG_FLAKE_RATIO = 0.3;

function randomBetween(min, max) {
    return min + Math.random() * (max - min);
}

function createSnowflakes(container) {
    // Nombre de flocons : data-flakes="..." sur la zone
    const count = Number(container.dataset.flakes) || DEFAULT_FLAKE_COUNT;

    for (let i = 0; i < count; i++) {
        const isBig = Math.random() < BIG_FLAKE_RATIO;
        const size = isBig ? randomBetween(14, 24) : randomBetween(7, 12);

        const flake = document.createElement("div");
        const drawing = document.createElement("div");

        flake.className = "flake flake-star";
        drawing.className = "flake-drawing";
        flake.appendChild(drawing);

        flake.style.setProperty("--x", randomBetween(0, 100).toFixed(1) + "%");
        flake.style.setProperty("--size", size.toFixed(1) + "px");
        flake.style.setProperty("--opacity", randomBetween(0.55, 1).toFixed(2));
        flake.style.setProperty("--duration", randomBetween(7, 15).toFixed(2) + "s");
        flake.style.setProperty("--delay", (-randomBetween(0, 15)).toFixed(2) + "s");
        flake.style.setProperty("--sway", randomBetween(2, 4.5).toFixed(2) + "s");

        container.appendChild(flake);
    }
}

export function initSnow() {
    document.querySelectorAll(".snow").forEach(createSnowflakes);
}
