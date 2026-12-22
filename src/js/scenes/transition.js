/**
 * Écran de transition entre l'intro et l'appartement.
 */

import { byId } from "../core/dom.js";

/**
 * @param {object} options
 * @param {() => void} options.onContinue Appelé au clic sur le bouton.
 */
export function createTransitionScene({ onContinue }) {
    const screen = byId("transition");
    const button = byId("transitionBtn");

    button.addEventListener("click", onContinue);

    return {
        open() {
            screen.classList.add("visible");
            button.focus();
        },
        close() {
            screen.classList.remove("visible");
        }
    };
}
