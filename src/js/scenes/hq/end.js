/**
 * L'écran de fin, selon le choix fait dans le bureau : la carte de membre si
 * on a rejoint la Mafiabey, du sang si on a refusé. Textes : TEXTES.qg.fin.
 */

import { byId } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { fitSvg } from "../../core/svgScene.js";
import { drawBlood, drawPaws } from "./endArt.js";

const NAME_SIZE = 11;   // taille du pseudo sur la carte (cqw), réduite s'il est long
const MAX_TILT_DEG = 14;
const STIFFNESS = 600;  // raideur du ressort : plus c'est haut, plus c'est vif

/**
 * @param {object} options
 * @param {() => void} options.onBackToChoice
 * @param {() => void} options.onChapters
 */
export function createEndScene({ onBackToChoice, onChapters }) {
    const screen = byId("endScreen");
    const card = byId("endCard");

    let joined = true;

    const scene = fitSvg(screen, byId("endArt"), (width) => joined ? drawPaws(width) : drawBlood(width));

    // La carte penche vers l'endroit où se trouve la souris (ou le doigt).
    // Un ressort amorti la rejoint en partant de l'arrêt : pas de sursaut.
    const current = { x: 0, y: 0 };
    const speed = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;

    function paint() {
        card.style.setProperty("--tilt-x", current.x.toFixed(2) + "deg");
        card.style.setProperty("--tilt-y", current.y.toFixed(2) + "deg");

        // Les reflets (hq.css) se déplacent avec l'angle. nx et ny vont de -1 à 1.
        const nx = current.y / MAX_TILT_DEG;
        const ny = -current.x / MAX_TILT_DEG;

        card.style.setProperty("--glint-x", (50 + nx * 45).toFixed(1) + "%");
        card.style.setProperty("--glint-y", (50 + ny * 45).toFixed(1) + "%");
        card.style.setProperty("--sheen", (50 - nx * 40 - ny * 25).toFixed(1) + "%");
        card.style.setProperty("--glint", Math.min(1, Math.hypot(nx, ny)).toFixed(2));
    }

    function step(now) {
        const dt = Math.min((now - last) / 1000, 0.05);
        let moving = false;

        last = now;

        ["x", "y"].forEach(function(axis) {
            speed[axis] += ((target[axis] - current[axis]) * STIFFNESS - speed[axis] * 2 * Math.sqrt(STIFFNESS)) * dt;
            current[axis] += speed[axis] * dt;
            moving = moving || Math.abs(speed[axis]) > 0.05 || Math.abs(target[axis] - current[axis]) > 0.05;
        });

        paint();
        frame = moving ? requestAnimationFrame(step) : 0;
    }

    function tilt(x, y) {
        target.x = -y * MAX_TILT_DEG * 2;
        target.y = x * MAX_TILT_DEG * 2;

        if (!frame) {
            last = performance.now();
            frame = requestAnimationFrame(step);
        }
    }

    function flatten() {
        cancelAnimationFrame(frame);
        frame = 0;
        current.x = current.y = speed.x = speed.y = target.x = target.y = 0;
        paint();
    }

    function follow(event) {
        const box = card.getBoundingClientRect();
        // De -0,5 (bord gauche ou haut) à 0,5 (bord droit ou bas). Un doigt
        // qui sort de la carte reste suivi : on le ramène au bord.
        const ratio = (value) => Math.max(-0.5, Math.min(0.5, value - 0.5));

        tilt(ratio((event.clientX - box.left) / box.width), ratio((event.clientY - box.top) / box.height));
    }

    card.addEventListener("pointerdown", follow);
    card.addEventListener("pointermove", follow);
    card.addEventListener("pointerleave", () => tilt(0, 0));
    card.addEventListener("pointercancel", () => tilt(0, 0));

    // Le pseudo n'est jamais coupé : on réduit sa taille jusqu'à ce qu'il tienne
    function fitName() {
        const label = byId("endCardName");

        label.style.fontSize = NAME_SIZE + "cqw";

        if (label.scrollWidth > label.clientWidth) {
            label.style.fontSize = (NAME_SIZE * label.clientWidth / label.scrollWidth * 0.98).toFixed(2) + "cqw";
        }
    }

    byId("endChoice").addEventListener("click", onBackToChoice);
    byId("endChapters").addEventListener("click", onChapters);

    /** @param {{ joined?: boolean, name?: string }} [result] */
    function open(result = {}) {
        joined = result.joined !== false;

        const name = result.name || t("qg.noms.moi");
        const ending = "qg.fin." + (joined ? "recrue" : "elimine");

        screen.classList.toggle("is-dead", !joined);
        byId("endTitle").textContent = t(ending + ".titre");
        byId("endText").textContent = t(ending + ".texte").replace("{nom}", name);
        card.hidden = !joined;
        flatten();
        byId("endCardName").textContent = name;

        screen.classList.add("visible");
        screen.scrollTop = 0;
        scene.redraw();
        fitName();
        document.fonts.ready.then(fitName);   // la largeur change avec la police
        byId("endTitle").focus();
    }

    function close() {
        flatten();
        screen.classList.remove("visible");
    }

    return { open, close };
}
