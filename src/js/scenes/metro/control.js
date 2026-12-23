/**
 * La salle de contrôle du métro. Un clic sur le pupitre ouvre le puzzle des
 * aiguillages ; une fois la rame appelée, la porte de sortie ramène au quai.
 * Les textes sont dans TEXTES.controle.
 */

import { byId } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { fitSvg } from "../../core/svgScene.js";
import { drawControlRoom } from "./controlArt.js";
import { createSwitchPuzzle } from "./switchPuzzle.js";

/**
 * @param {object} options
 * @param {() => void} options.onLeave Appelé quand on sort, la rame appelée.
 * @param {() => void} options.onSolved Appelé dès que la rame est appelée.
 */
export function createControlScene({ onLeave, onSolved }) {
    const screen = byId("controlScreen");
    const art = byId("controlArt");
    const caption = byId("controlCaption");
    const overlay = byId("switchOverlay");

    let puzzle = null;
    let room = null;

    puzzle = createSwitchPuzzle({
        onChange() {
            room?.redraw();

            if (puzzle?.solved) {
                onSolved();
            }
        }
    });
    room = fitSvg(screen, art, (width, height) => drawControlRoom(width, height, puzzle));
    puzzle.reset();

    function say(key) {
        caption.textContent = t("controle." + key);
    }

    function showPanel(visible) {
        overlay.hidden = !visible;

        if (visible) {
            byId("switchClose").focus();
        } else if (puzzle.solved) {
            say("messages.sortir");
        }
    }

    function inspect(name) {
        if (name === "panel") {
            showPanel(true);
        } else if (name === "exit" && puzzle.solved) {
            onLeave();
        } else {
            say("messages." + name);
        }
    }

    art.addEventListener("click", function(event) {
        const target = event.target.closest("[data-spot]");

        if (target) {
            inspect(target.dataset.spot);
        }
    });

    art.addEventListener("keydown", function(event) {
        const target = event.target.closest("[data-spot]");

        if (target && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            inspect(target.dataset.spot);
        }
    });

    byId("switchClose").addEventListener("click", () => showPanel(false));

    function open() {
        showPanel(false);
        say("arrivee");
        screen.classList.add("visible");
        room.redraw();
        puzzle.start();
    }

    function close() {
        puzzle.stop();
        screen.classList.remove("visible");
    }

    return {
        open,
        close,
        resetPuzzle: puzzle.reset
    };
}
