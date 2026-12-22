/**
 * Devant le cinéma : les jumeaux Albert et Albert.
 *
 * Même principe que le parc : boîte de dialogue, texte écrit lettre par
 * lettre, clic pour continuer. Les textes sont dans TEXTES.cinema.
 *
 * Chaque réplique de TEXTES.cinema.repliques porte :
 *   qui    : "albert1" | "albert2" | "judy" | "moi" (les pensées du joueur)
 *   texte  : ce qui est dit
 *   donne  : (optionnel) Judy pose les moustaches et le grille-pain sur le comptoir (un par un)
 *   moustaches : (optionnel) les Albert se mettent les moustaches
 *
 * Le jumeau qui parle s'agite un peu. Judy n'arrive qu'à sa première réplique.
 */

import { byId } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { createTypewriter } from "../core/typewriter.js";
import { TEXTES } from "../data/textes.js";

const TYPING_DELAY_MS = 24;

/**
 * @param {object} options
 * @param {() => void} options.onFinish Appelé après la dernière réplique.
 */
export function createCinemaScene({ onFinish }) {
    const screen = byId("cinemaScreen");
    const box = byId("cinemaDialogue");
    const hint = byId("cinemaHint");
    const nextButton = byId("cinemaNext");
    const speaker = box.querySelector(".speaker");
    const twins = {
        albert1: screen.querySelector(".cinema-albert-1"),
        albert2: screen.querySelector(".cinema-albert-2")
    };

    const lines = TEXTES.cinema.repliques;

    const names = {
        albert1: TEXTES.cinema.albert,
        albert2: TEXTES.cinema.albert,
        judy: TEXTES.dialogue.locuteur,
        moi: TEXTES.judy.narrateur
    };

    let index = 0;
    let finished = true;

    const typewriter = createTypewriter({
        target: byId("cinemaText"),
        delay: TYPING_DELAY_MS,
        onStart() {
            hint.textContent = t("indice.terminerTexte");
            nextButton.textContent = t("bouton.terminer");
        },
        onFinish() {
            hint.textContent = t("indice.continuer");
            nextButton.textContent = index === lines.length - 1 ? t("cinema.boutonFin") : t("bouton.suivant");
        }
    });

    function showLine(number) {
        index = number;

        const line = lines[number];

        speaker.textContent = names[line.qui];

        // Le jumeau qui parle s'agite ; les pensées du joueur sont en italique
        Object.keys(twins).forEach(function(key) {
            twins[key].classList.toggle("is-speaking", key === line.qui);
        });
        screen.classList.toggle("is-thinking", line.qui === "moi");
        screen.dataset.speaker = line.qui;   // couleur du texte (cinema.css)

        // Judy et le cadeau dépendent de l'avancement dans le dialogue (pas d'un événement
        // ponctuel) : même en passant très vite, l'état affiché est toujours le bon.
        const upToNow = lines.slice(0, number + 1);

        screen.classList.toggle("judy-here", upToNow.some(function(past) {
            return past.qui === "judy";
        }));
        screen.classList.toggle("has-gift", upToNow.some(function(past) {
            return past.donne;
        }));

        screen.classList.toggle("has-moustaches", upToNow.some(function(past) {
            return past.moustaches;
        }));

        typewriter.start(line.texte);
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
        screen.classList.remove("judy-here", "has-gift", "has-moustaches", "is-thinking");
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
