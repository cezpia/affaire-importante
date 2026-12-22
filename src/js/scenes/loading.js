/**
 * Écran de connexion à la session (entre l'appartement et le PC) :
 * des lignes de texte vert s'écrivent pendant qu'une barre se remplit.
 */

import { byId } from "../core/dom.js";
import { TEXTES } from "../data/textes.js";

const DURATION_MS = 3600;       // durée totale du chargement
const TICK_MS = 50;             // fréquence de mise à jour
const HANDOFF_DELAY_MS = 500;   // pause à 100 % avant de passer au bureau

/**
 * @param {object} options
 * @param {() => void} options.onDone Appelé quand le chargement est terminé.
 */
export function createLoadingScene({ onDone }) {
    const screen = byId("loading");
    const linesElement = byId("loadingLines");
    const fill = byId("loadingFill");
    const percent = byId("loadingPercent");

    let tickTimer = null;
    let handoffTimer = null;

    function open() {
        const lines = TEXTES.connexion.lignes;

        screen.hidden = false;
        linesElement.textContent = "";
        fill.style.width = "0%";
        percent.textContent = "0%";

        const start = Date.now();
        let nextLine = 0;

        tickTimer = setInterval(function() {
            const elapsed = Date.now() - start;
            const progress = Math.min(100, Math.round(elapsed / DURATION_MS * 100));

            fill.style.width = progress + "%";
            percent.textContent = progress + "%";

            // Une ligne apparaît à intervalles réguliers
            while (nextLine < lines.length && elapsed >= nextLine * DURATION_MS / lines.length) {
                linesElement.textContent += lines[nextLine] + "\n";
                nextLine++;
            }

            if (elapsed >= DURATION_MS) {
                clearInterval(tickTimer);
                handoffTimer = setTimeout(onDone, HANDOFF_DELAY_MS);
            }
        }, TICK_MS);
    }

    function close() {
        clearInterval(tickTimer);
        clearTimeout(handoffTimer);
        screen.hidden = true;
    }

    return { open, close };
}
