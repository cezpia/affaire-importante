/**
 * Derrière la sortie de secours : un escalier qui descend. Un clic dessus et
 * la caméra descend les marches, puis on arrive dans le métro.
 * Les textes sont dans TEXTES.escalier.
 */

import { byId } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { camera, fitSvg, line, polygon, tween } from "../../core/svgScene.js";

const STEPS = 34;
const TREAD = 0.6;     // profondeur d'une marche
const RISE = 0.4;      // hauteur d'une marche
const HALF = 1.5;      // demi-largeur de la cage d'escalier
const DESCENT_STEPS = 13;
const DESCENT_MS = 3200;

// Position de la marche i (son nez, côté joueur)
const stepZ = (i) => 1.5 + i * TREAD;
const stepY = (i) => 2.07 + i * RISE;
const ceilingY = (i) => stepY(i) - 4.3;

function draw(width, height, walked) {
    const f = Math.min(height * 0.72, width * 0.9);
    // La caméra suit la pente, avec un petit à-coup à chaque marche
    const bob = Math.sin(walked * Math.PI * 2) * 0.07 * (walked > 0 && walked < DESCENT_STEPS ? 1 : 0);
    const cz = walked * TREAD;
    const cy = walked * RISE + bob;
    const p = camera({ vx: width / 2, vy: height - f * 1.38, f, cy, cz });
    // Deux tranches de plus derrière la première marche : en écran large, les
    // murs vont ainsi jusqu'aux bords
    const first = Math.floor(walked) - 2;
    const shade = (i) => Math.min(1, Math.max(0, 1 - (i - walked) / 17));
    let svg = `<rect width="${width}" height="${height}" fill="#020104"/>`;

    // Du fond vers le joueur
    for (let i = STEPS - 1; i >= first; i--) {
        const k = shade(i);
        const gray = (base) => `rgb(${base.map((c) => Math.round(c * (0.12 + 0.88 * k))).join(",")})`;
        const z0 = stepZ(i);
        const z1 = stepZ(i + 1);
        const y = stepY(i);

        // Murs et plafond de la tranche
        [-HALF, HALF].forEach(function(x) {
            svg += polygon([p(x, ceilingY(i), z0), p(x, ceilingY(i + 1), z1), p(x, stepY(i + 1), z1), p(x, y, z0)],
                gray(x < 0 ? [74, 62, 82] : [62, 52, 70]));
            // Bande de carrelage vert et main courante
            svg += polygon([p(x, y - 1.55, z0), p(x, stepY(i + 1) - 1.55, z1), p(x, stepY(i + 1) - 1.3, z1), p(x, y - 1.3, z0)],
                gray([46, 98, 82]));
            svg += line(p(x * 0.9, y - 1.05, z0), p(x * 0.9, stepY(i + 1) - 1.05, z1), gray([190, 160, 96]), f * 0.045 / Math.max(z0 - cz, 0.5), 'stroke-linecap="round"');

            if (i % 3 === 0) {
                svg += line(p(x * 0.9, y - 1.05, z0), p(x, y - 0.95, z0), gray([150, 125, 76]), f * 0.025 / Math.max(z0 - cz, 0.5));
                svg += line(p(x, ceilingY(i), z0), p(x, y, z0), "rgba(0,0,0,0.35)", 2);
            }
        });

        svg += polygon([p(-HALF, ceilingY(i), z0), p(HALF, ceilingY(i), z0), p(HALF, ceilingY(i + 1), z1), p(-HALF, ceilingY(i + 1), z1)],
            gray([38, 32, 46]));

        // La marche (vue d'en haut, la contremarche est cachée) et son nez antidérapant
        svg += polygon([p(-HALF, y, z0), p(HALF, y, z0), p(HALF, y, z1), p(-HALF, y, z1)], gray(i % 2 ? [122, 111, 126] : [108, 98, 112]));
        svg += polygon([p(-HALF, y, z1 - 0.07), p(HALF, y, z1 - 0.07), p(HALF, y, z1), p(-HALF, y, z1)], gray([176, 143, 72]));
        svg += line(p(-HALF, y, z1), p(HALF, y, z1), "rgba(0,0,0,0.7)", Math.max(2, f * 0.03 / Math.max(z1 - cz, 0.6)));

        // Une veilleuse de secours de temps en temps
        if (i % 6 === 4) {
            const [x, ly] = p(0, ceilingY(i) + 0.12, z0);
            const r = f * 0.16 / Math.max(z0 - cz, 0.6);

            svg += `<ellipse cx="${x}" cy="${ly}" rx="${r * 4}" ry="${r * 2.4}" fill="url(#stairGlow)" opacity="${k}"/>`;
            svg += `<rect x="${x - r}" y="${ly - r / 3}" width="${r * 2}" height="${r * 0.6}" rx="${r / 4}" fill="#ffe6ae" opacity="${0.3 + 0.7 * k}"/>`;
        }
    }

    return `<defs><radialGradient id="stairGlow"><stop offset="0" stop-color="#ffcf7a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs>` + svg;
}

/**
 * @param {object} options
 * @param {() => void} options.onDone Appelé une fois en bas de l'escalier.
 */
export function createStairsScene({ onDone }) {
    const screen = byId("stairsScreen");
    const button = byId("stairsButton");
    const caption = byId("stairsCaption");

    let walked = 0;
    let stop = null;

    const scene = fitSvg(screen, byId("stairsArt"), (width, height) => draw(width, height, walked));

    button.addEventListener("click", function() {
        if (stop) {
            return;
        }

        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        caption.hidden = true;
        button.disabled = true;

        stop = tween(still ? 600 : DESCENT_MS, function(k) {
            // Départ lent puis de plus en plus vite, sans freiner : le fondu
            // au noir tombe au moment le plus rapide
            walked = still ? 0 : DESCENT_STEPS * k * k;
            scene.redraw();
            screen.style.setProperty("--fade", Math.max(0, (k - 0.6) / 0.4));
        }, onDone);
    });

    function open() {
        walked = 0;
        caption.hidden = false;
        caption.textContent = t("escalier.consigne");
        button.disabled = false;
        screen.style.setProperty("--fade", 0);
        screen.classList.add("visible");
        scene.redraw();
    }

    function close() {
        if (stop) {
            stop();
            stop = null;
        }

        screen.classList.remove("visible");
    }

    return { open, close };
}
