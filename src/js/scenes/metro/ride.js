/**
 * Le trajet en métro : annonce sonore, démarrage, contrôle du hamster, arrivée.
 * À la fin les portes s'ouvrent et un clic dessus fait sortir.
 * Le dessin est dans rideArt.js, les textes dans TEXTES.rame.
 */

import { byId, restartAnimation } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { fitSvg } from "../../core/svgScene.js";
import { createTypewriter } from "../../core/typewriter.js";
import { TEXTES } from "../../data/textes.js";
import { drawRide, TUNNEL_PERIOD } from "./rideArt.js";

const TYPING_DELAY_MS = 24;
const CRUISE = 1500;          // vitesse de défilement du tunnel (unités/s)
const DEPART_MS = 3200;       // le temps d'écouter l'annonce
const HAMSTER_MS = 8000;          // le hamster arrive une fois la rame lancée
const FLEE_MS = 1100;
const BRAKE_MS = 2600;

/**
 * @param {object} options
 * @param {() => void} options.onExit Appelé au clic sur les portes ouvertes.
 */
export function createRideScene({ onExit }) {
    const screen = byId("rideScreen");
    const art = byId("rideArt");
    const caption = byId("rideCaption");
    const box = byId("rideDialogue");
    const speaker = box.querySelector(".speaker");
    const hint = byId("rideHint");
    const nextButton = byId("rideNext");
    const payButton = byId("ridePay");

    const lines = TEXTES.rame.repliques;
    const scene = fitSvg(screen, art, drawRide);

    let timers = [];
    let frame = 0;
    let last = null;
    let speed = 0;
    let target = 0;
    let offset = 0;
    let index = 0;
    let talking = false;

    const typewriter = createTypewriter({
        target: byId("rideText"),
        delay: TYPING_DELAY_MS,
        onStart() {
            payButton.hidden = true;
            nextButton.hidden = false;
            hint.textContent = t("indice.terminerTexte");
            nextButton.textContent = t("bouton.terminer");
        },
        onFinish() {
            const mustPay = Boolean(lines[index].payer);

            payButton.hidden = !mustPay;
            nextButton.hidden = mustPay;
            hint.textContent = mustPay ? "" : t("indice.continuer");
            nextButton.textContent = t("bouton.suivant");
        }
    });

    const later = (ms, action) => timers.push(setTimeout(action, ms));

    function announce(key) {
        caption.hidden = false;
        caption.textContent = t("rame." + key);
    }

    function flicker() {
        restartAnimation(screen, "is-flickering");
    }

    function tick(now) {
        const elapsed = last === null ? 0 : Math.min((now - last) / 1000, 0.1);

        last = now;
        // Accélération et freinage progressifs
        speed += Math.sign(target - speed) * Math.min(Math.abs(target - speed), CRUISE / (BRAKE_MS / 1000) * elapsed);
        offset = (offset + speed * elapsed) % TUNNEL_PERIOD;

        art.querySelectorAll(".ride-tunnel").forEach(function(element) {
            element.setAttribute("transform", `translate(${(-offset).toFixed(1)} 0)`);
        });

        screen.classList.toggle("is-moving", speed > 100);
        frame = requestAnimationFrame(tick);
    }

    function showLine(number) {
        index = number;
        speaker.textContent = TEXTES.rame.noms[lines[number].qui];
        box.dataset.speaker = lines[number].qui;
        typewriter.start(lines[number].texte);
    }

    function hamsterArrives() {
        caption.hidden = true;
        screen.classList.add("has-hamster");

        later(900, function() {
            talking = true;
            box.hidden = false;
            showLine(0);
            box.focus();
        });
    }

    function advance() {
        if (!talking) {
            return;
        }

        if (typewriter.isTyping) {
            typewriter.finish();
        } else if (lines[index].payer) {
            return;   // il faut payer
        } else if (index < lines.length - 1) {
            showLine(index + 1);
        } else {
            flee();
        }
    }

    function flee() {
        talking = false;
        box.hidden = true;
        screen.classList.add("hamster-flees");

        later(FLEE_MS + 500, function() {
            flicker();
            announce("arrivee");
            target = 0;
        });

        later(FLEE_MS + 500 + BRAKE_MS + 700, function() {
            screen.classList.add("is-open");
            announce("portes");
        });
    }

    box.addEventListener("click", advance);

    box.addEventListener("keydown", function(event) {
        if (event.target === box && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            advance();
        }
    });

    payButton.addEventListener("click", function(event) {
        event.stopPropagation();
        showLine(index + 1);
        box.focus();
    });

    art.addEventListener("click", function(event) {
        if (screen.classList.contains("is-open") && event.target.closest(".ride-doorway")) {
            onExit();
        }
    });

    art.addEventListener("keydown", function(event) {
        if (screen.classList.contains("is-open") && (event.key === "Enter" || event.key === " ") && event.target.closest(".ride-doorway")) {
            event.preventDefault();
            onExit();
        }
    });

    // Une fois ouvertes, les portes s'atteignent aussi au clavier
    screen.addEventListener("transitionend", function(event) {
        if (screen.classList.contains("is-open") && event.target.classList.contains("ride-leaf")) {
            art.querySelector(".ride-doorway").setAttribute("tabindex", "0");
        }
    });

    function reset() {
        timers.forEach(clearTimeout);
        timers = [];
        cancelAnimationFrame(frame);
        typewriter.stop();
        talking = false;
        speed = 0;
        target = 0;
        offset = 0;
        last = null;
        box.hidden = true;
        screen.classList.remove("has-hamster", "hamster-flees", "is-open", "is-moving", "is-flickering");
    }

    function open() {
        reset();
        screen.classList.add("visible");
        scene.redraw();
        frame = requestAnimationFrame(tick);

        announce("annonce");
        flicker();

        later(DEPART_MS, function() {
            flicker();   // les lumières sautent au démarrage
            target = CRUISE;
        });
        later(HAMSTER_MS, hamsterArrives);
    }

    function close() {
        reset();
        screen.classList.remove("visible");
    }

    return { open, close };
}
