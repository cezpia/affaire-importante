/**
 * Le bureau de la direction : le sac tombe, le fauteuil se retourne sur Lilith,
 * puis le choix final. Accepter demande le nom ; si on refuse, Lilith sort un
 * revolver et tire (flash blanc `#shotFlash`, hors de la scène pour durer) ;
 * les deux mènent à l'écran de fin (end.js). Textes : TEXTES.qg.bureau.
 */

import { byId, restartAnimation } from "../../core/dom.js";
import { fitSvg } from "../../core/svgScene.js";
import { TEXTES } from "../../data/textes.js";
import { createDialogue } from "./dialogue.js";
import { drawOffice, setChairAngle } from "./officeArt.js";

const SPIN_MS = 2200;
const AIM_MS = 2300;     // Lilith sort le revolver et nous met en joue
const SHOT_MS = 500;     // l'écran de fin arrive sous le flash
const SIGN_MS = 3400;    // le stylo doré signe la carte, sur le bureau

/**
 * @param {object} options
 * @param {(result: { joined: boolean, name?: string }) => void} options.onEnd
 * @param {() => void} options.onChoice Appelé quand le choix final s'affiche.
 */
export function createOfficeScene({ onEnd, onChoice }) {
    const screen = byId("officeScreen");
    const choice = byId("officeChoice");
    const form = byId("officeForm");
    const input = byId("officeName");
    const art = byId("officeArt");
    const scene = fitSvg(screen, art, drawOffice);
    const texts = TEXTES.qg.bureau;

    let timer = null;
    let frame = 0;

    const dialogue = createDialogue({
        box: byId("officeDialogue"),
        names: TEXTES.qg.noms,
        lines: texts.avant
    });

    const later = (ms, action) => timer = setTimeout(action, ms);

    function spin() {
        const start = performance.now();

        screen.classList.add("is-spinning");

        function turn(now) {
            const t = Math.min(1, (now - start) / SPIN_MS);

            // Démarrage et arrêt en douceur
            setChairAngle(art, 180 * (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2));

            if (t < 1) {
                frame = requestAnimationFrame(turn);
                return;
            }

            screen.classList.replace("is-spinning", "is-revealed");
            dialogue.start(texts.revelation, ask);
        }

        frame = requestAnimationFrame(turn);
    }

    function ask() {
        onChoice();
        choice.hidden = false;
        choice.focus();   // aucune réponse présélectionnée
    }

    function accept() {
        choice.hidden = true;
        dialogue.start(texts.accepte, function() {
            form.hidden = false;
            input.value = "";
            input.focus();
        });
    }

    function refuse() {
        choice.hidden = true;
        dialogue.start(texts.refuse, function() {
            screen.classList.add("is-aiming");
            later(AIM_MS, shoot);
        });
    }

    function shoot() {
        screen.classList.add("is-shooting");
        restartAnimation(byId("shotFlash"), "is-on");
        later(SHOT_MS, () => onEnd({ joined: false }));
    }

    function sign(event) {
        event.preventDefault();

        const name = input.value.trim();

        if (!name) {
            input.focus();
            return;
        }

        form.hidden = true;
        screen.classList.add("is-signing");
        later(SIGN_MS, () => onEnd({ joined: true, name }));
    }

    byId("officeAccept").addEventListener("click", accept);
    byId("officeRefuse").addEventListener("click", refuse);
    form.addEventListener("submit", sign);
    function reset() {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        setChairAngle(art, 0);
        dialogue.stop();
        choice.hidden = true;
        form.hidden = true;
        screen.classList.remove("is-unsacked", "is-spinning", "is-revealed", "is-aiming", "is-shooting", "is-signing");
    }

    /** @param {{ atChoice?: boolean }} [options] `atChoice` : retour direct au choix. */
    function open({ atChoice = false } = {}) {
        reset();
        screen.classList.add("visible");
        scene.redraw();

        if (atChoice) {
            screen.classList.add("is-unsacked", "is-revealed");
            setChairAngle(art, 180);
            ask();
            return;
        }

        // Le sac remonte, puis la voix derrière le fauteuil
        later(500, function() {
            screen.classList.add("is-unsacked");
            later(1500, function() {
                dialogue.start(texts.avant, spin);
            });
        });
    }

    function close() {
        reset();
        screen.classList.remove("visible");
    }

    return { open, close };
}
