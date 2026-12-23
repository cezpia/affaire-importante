/**
 * Scène d'introduction : le Sergent parle, l'avis de disparition apparaît.
 *
 * Les dialogues (src/js/data/textes.js) sont découpés en trois phases :
 *   avant     : l'avis n'est pas encore affiché
 *   affichage : le policier se décale et l'avis apparaît (première ligne)
 *   apres     : l'avis se réduit sur le côté et le policier revient au centre
 */

import { byId } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { createTypewriter } from "../core/typewriter.js";
import { TEXTES } from "../data/textes.js";

const TYPING_DELAY_MS = 18;
const POSTER_APPEAR_DELAY_MS = 700; // le temps que le policier finisse de glisser

/**
 * @param {object} options
 * @param {() => void} options.onFinish Appelé après le dernier dialogue.
 */
export function createIntroScene({ onFinish }) {
    const { avant, affichage, apres } = TEXTES.dialogues;
    const lines = [...avant, ...affichage, ...apres];

    const posterShowIndex = avant.length;
    const posterShrinkIndex = posterShowIndex + affichage.length;
    const lastIndex = lines.length - 1;

    const scene = byId("scene");
    const dialogue = byId("dialogue");
    const speaker = byId("speaker");
    const dialogueText = byId("dialogueText");
    const nextButton = byId("nextButton");
    const hint = byId("hint");
    const characterStage = byId("characterStage");
    const poster = byId("poster");
    const chapterLabel = byId("chapterLabel");

    let current = 0;
    let finished = false;
    let posterTimer = null;

    const typewriter = createTypewriter({
        target: dialogueText,
        delay: TYPING_DELAY_MS,
        onStart() {
            hint.textContent = t("indice.terminerTexte");
            nextButton.textContent = t("bouton.terminer");
        },
        onFinish() {
            if (current === lastIndex) {
                hint.textContent = t("indice.missionCommence");
                nextButton.textContent = t("bouton.commencer");
            } else {
                hint.textContent = t("indice.continuer");
                nextButton.textContent = t("bouton.suivant");
            }
        }
    });

    // L'avis doit toujours finir visible : si le joueur passe les répliques
    // avant la fin du délai, on le révèle tout de suite plutôt que jamais.
    function revealPoster() {
        clearTimeout(posterTimer);
        poster.classList.add("visible");
    }

    function showLine(index) {
        speaker.textContent = lines[index].speaker;

        if (index === posterShowIndex) {
            // Le policier glisse à gauche, puis l'avis apparaît
            characterStage.classList.add("show-poster");

            posterTimer = setTimeout(revealPoster, POSTER_APPEAR_DELAY_MS);
        } else if (index > posterShowIndex) {
            revealPoster();
        }

        if (index === posterShrinkIndex) {
            // Le policier revient au centre, l'avis rétrécit et se range sur le côté
            characterStage.classList.remove("show-poster");
            characterStage.classList.add("poster-small");
        }

        typewriter.start(lines[index].text);
    }

    function advance() {
        if (finished) {
            return;
        }

        // Si le texte s'écrit, on le révèle entièrement
        if (typewriter.isTyping) {
            typewriter.finish();
            return;
        }

        current++;

        if (current > lastIndex) {
            finish();
            return;
        }

        showLine(current);
    }

    /** Lance l'intro depuis le début (aussi utilisable pour la rejouer). */
    function open() {
        // Remise à zéro : l'intro peut avoir déjà été jouée ou interrompue
        finished = false;
        current = 0;
        clearTimeout(posterTimer);

        dialogue.style.display = "";
        characterStage.style.display = "";
        scene.classList.remove("chapter-mode");
        characterStage.classList.remove("show-poster", "poster-small");
        poster.classList.remove("visible");
        chapterLabel.innerHTML = t("chapitres.intro");

        showLine(0);
    }

    /** Retire l'intro et tout son décor (voir css : .scene.chapter-mode). */
    function close() {
        finished = true;

        typewriter.stop();
        clearTimeout(posterTimer);

        dialogue.style.display = "none";
        characterStage.style.display = "none";
        scene.classList.add("chapter-mode");
    }

    /** Intro terminée ou sautée (partie reprise) : le commissariat laisse la place. */
    function skip() {
        close();
        chapterLabel.innerHTML = t("chapitres.partie1");
    }

    function finish() {
        skip();
        onFinish();
    }

    // Le bouton est dans la boîte : son clic remonte naturellement ici,
    // il n'a donc pas de gestionnaire propre.
    dialogue.addEventListener("click", advance);

    dialogue.addEventListener("keydown", function(event) {
        // Seulement si la zone de dialogue elle-même possède le focus
        if (event.target !== dialogue) {
            return;
        }

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            advance();
        }
    });

    return { open, close, skip };
}
