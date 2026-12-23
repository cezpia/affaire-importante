/**
 * Boîte de dialogue des scènes du QG : texte écrit lettre par lettre, clic (ou
 * Entrée) pour continuer. Chaque réplique porte `qui` et `texte`.
 */

import { restartAnimation } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { createTypewriter } from "../../core/typewriter.js";

const TYPING_DELAY_MS = 24;

/**
 * @param {object} options
 * @param {HTMLElement} options.box        La section `.dialogue`.
 * @param {object[]} [options.lines]       Répliques (ou passées à `start`).
 * @param {Record<string, string>} options.names
 * @param {(line: object) => void} [options.onLine] Appelé au début de chaque réplique.
 * @param {() => void} [options.onEnd]     Appelé après la dernière.
 */
export function createDialogue({ box, lines, names, onLine, onEnd }) {
    const speaker = box.querySelector(".speaker");
    const hint = box.querySelector(".hint");
    const next = box.querySelector(".next");

    let current = lines;
    let end = onEnd;
    let index = 0;
    let active = false;

    const typewriter = createTypewriter({
        target: box.querySelector(".dialogue-text"),
        delay: TYPING_DELAY_MS,
        onStart() {
            hint.textContent = t("indice.terminerTexte");
            next.textContent = t("bouton.terminer");
        },
        onFinish() {
            hint.textContent = t("indice.continuer");
            next.textContent = t("bouton.suivant");
        }
    });

    function show(number) {
        index = number;

        const line = current[number];

        speaker.textContent = names[line.qui];
        box.dataset.who = line.qui;
        box.classList.toggle("is-thought", line.qui === "moi");

        if (onLine) {
            onLine(line);
        }

        typewriter.start(line.texte);
    }

    function advance() {
        if (!active) {
            return;
        }

        if (typewriter.isTyping) {
            typewriter.finish();
        } else if (index < current.length - 1) {
            show(index + 1);
        } else {
            stop();

            if (end) {
                end();
            }
        }
    }

    function start(newLines = lines, newEnd = onEnd) {
        current = newLines;
        end = newEnd;
        active = true;
        box.hidden = false;
        restartAnimation(box, "is-new");
        show(0);
        box.focus();
    }

    function stop() {
        active = false;
        typewriter.stop();
        box.hidden = true;
    }

    box.addEventListener("click", advance);

    box.addEventListener("keydown", function(event) {
        if (event.target === box && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            advance();
        }
    });

    return { start, stop };
}
