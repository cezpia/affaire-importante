/**
 * D'abord le joueur réfléchit seul (théories farfelues), puis Judy débloque l'enquête : elle retourne le papier reconstitué, au dos duquel
 * se trouve un message codé écrit à la main.
 *
 * Même principe que les autres dialogues (texte lettre par lettre, clic pour
 * continuer). La réplique marquée `flip` retourne le papier.
 * Les textes sont dans TEXTES.judy.
 */

import { byId } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { createTypewriter } from "../core/typewriter.js";
import { TEXTES } from "../data/textes.js";
import { paper } from "./paper/index.js";

const TYPING_DELAY_MS = 22;

// Le recto : la brochure assemblée, avec les lignes de déchirure encore visibles
function frontSvg() {
    const tears = paper.pieces.map(function(piece) {
        return `<path d="${piece.tornPath}" fill="none" stroke="#fffdf4" stroke-width="4" stroke-linejoin="round"/>`;
    }).join("");

    return `<svg viewBox="0 0 ${paper.width} ${paper.height}" aria-hidden="true">
        <use href="#paper-brochure"/>${tears}
    </svg>`;
}

/**
 * @param {object} options
 * @param {() => void} options.onFinish Appelé après la dernière réplique.
 */
export function createJudyScene({ onFinish }) {
    const screen = byId("judyScreen");
    const card = byId("judyPaper");
    const box = byId("judyDialogue");
    const text = byId("judyText");
    const hint = byId("judyHint");
    const nextButton = byId("judyNext");
    const speaker = box.querySelector(".speaker");

    const lines = TEXTES.judy.repliques;

    let index = 0;
    let finished = true;

    byId("judyFront").innerHTML = frontSvg();
    card.style.setProperty("--ratio", String(paper.width / paper.height));

    const typewriter = createTypewriter({
        target: text,
        delay: TYPING_DELAY_MS,
        onStart() {
            hint.textContent = t("indice.terminerTexte");
            nextButton.textContent = t("bouton.terminer");
        },
        onFinish() {
            hint.textContent = t("indice.continuer");
            nextButton.textContent = index === lines.length - 1 ? t("judy.boutonFin") : t("bouton.suivant");
        }
    });

    function showLine(number) {
        index = number;

        // Pensées du joueur : nom différent, texte en italique, Judy pas encore arrivée
        const thinking = Boolean(lines[number].pensee);

        screen.classList.toggle("is-thinking", thinking);
        speaker.textContent = t(thinking ? "judy.narrateur" : "dialogue.locuteur");

        if (lines[number].flip) {
            card.classList.add("is-flipped");
        }

        typewriter.start(lines[number].texte);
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
        card.classList.remove("is-flipped");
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
