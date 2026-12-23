/**
 * Au retour dans le jeu : le dossier de l'enquête, avec l'endroit où on en
 * était, pour continuer ou choisir un chapitre.
 * Les textes sont dans TEXTES.reprise.
 */

import { byId, h } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { coverOverlay, hideOverlay, showOverlay } from "../core/overlay.js";

/**
 * @param {object} options
 * @param {() => void} options.onContinue
 * @param {() => void} options.onChapters
 * @param {() => { chapter: string, unlocked: number, total: number, finished: boolean }} options.getProgress
 */
export function createResumeScene({ onContinue, onChapters, getProgress }) {
    const screen = byId("resumeScreen");
    const continueButton = byId("resumeContinue");

    function showProgress() {
        const { chapter, unlocked, total, finished } = getProgress();

        byId("resumeStamp").textContent = t(finished ? "reprise.tamponClos" : "reprise.tampon");
        byId("resumeChapter").textContent = t("sommaire.noms." + chapter);
        byId("resumeCount").textContent = t("reprise.avancement").replace("{n}", unlocked).replace("{total}", total);
        byId("resumeBar").replaceChildren(...Array.from({ length: total }, function(_, i) {
            return h("span", { class: i < unlocked ? "is-done" : "" });
        }));
    }

    continueButton.addEventListener("click", onContinue);
    byId("resumeChapters").addEventListener("click", onChapters);
    return {
        open() {
            showProgress();
            showOverlay(screen);
            continueButton.focus();
        },
        close() {
            hideOverlay(screen);
        },
        /** Au rechargement vers un chapitre : un fondu depuis le fond, sans question. */
        cover() {
            coverOverlay(screen);
        }
    };
}
