/**
 * Le message est décodé : le papier (verso) porte le code et, en dessous, sa
 * traduction. Judy propose d'aller au cinéma pour suivre la piste.
 *
 * Même habillage que la scène de Judy (classes de judy.css).
 * Les textes sont dans TEXTES.messageDecode (le code : TEXTES.judy.messageCode).
 */

import { byId } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { createTypewriter } from "../core/typewriter.js";
import { TEXTES } from "../data/textes.js";

const TYPING_DELAY_MS = 22;

/**
 * @param {object} options
 * @param {() => void} options.onFinish Appelé après la dernière réplique.
 */
export function createDecodedScene({ onFinish }) {
    const screen = byId("decodedScreen");
    const box = byId("decodedDialogue");
    const hint = byId("decodedHint");
    const nextButton = byId("decodedNext");

    const lines = TEXTES.messageDecode.repliques;

    let index = 0;
    let finished = true;

    const typewriter = createTypewriter({
        target: byId("decodedText"),
        delay: TYPING_DELAY_MS,
        onStart() {
            hint.textContent = t("indice.terminerTexte");
            nextButton.textContent = t("bouton.terminer");
        },
        onFinish() {
            hint.textContent = t("indice.continuer");
            nextButton.textContent = index === lines.length - 1 ? t("messageDecode.boutonFin") : t("bouton.suivant");
        }
    });

    function showLine(number) {
        index = number;
        typewriter.start(lines[number]);
    }

    function advance() {
        if (finished) {
            return;
        }

        if (typewriter.isTyping) {
            typewriter.finish();
            return;
        }

        if (index >= lines.length - 1) {
            finished = true;
            onFinish();
            return;
        }

        showLine(index + 1);
    }

    box.addEventListener("click", advance);

    box.addEventListener("keydown", function(event) {
        if (event.target === box && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            advance();
        }
    });

    function open() {
        finished = false;
        screen.classList.add("visible");
        showLine(0);
        box.focus();
    }

    function close() {
        finished = true;
        typewriter.stop();
        screen.classList.remove("visible");
    }

    return { open, close };
}
