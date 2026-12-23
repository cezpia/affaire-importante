/**
 * La capture : Cezpia le garde nous attrape, nous met un sac sur la tête et
 * nous emmène. Textes : TEXTES.qg.capture.
 */

import { byId } from "../../core/dom.js";
import { fitSvg } from "../../core/svgScene.js";
import { TEXTES } from "../../data/textes.js";
import { drawCapture } from "./captureArt.js";
import { createDialogue } from "./dialogue.js";

/**
 * @param {object} options
 * @param {() => void} options.onArrived Appelé à l'arrivée chez le chef (encore dans le sac).
 */
export function createCaptureScene({ onArrived }) {
    const screen = byId("captureScreen");
    const scene = fitSvg(screen, byId("captureArt"), drawCapture);

    const dialogue = createDialogue({
        box: byId("captureDialogue"),
        lines: TEXTES.qg.capture.repliques,
        names: TEXTES.qg.noms,
        onLine(line) {
            screen.classList.toggle("in-sack", Boolean(line.sac));
        },
        onEnd: onArrived
    });

    function open() {
        screen.classList.remove("in-sack");
        screen.classList.add("visible");
        scene.redraw();
        dialogue.start();
    }

    function close() {
        dialogue.stop();
        screen.classList.remove("visible", "in-sack");
    }

    return { open, close };
}
