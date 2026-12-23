/**
 * Le choix d'un chapitre : une fiche par chapitre. Seuls ceux déjà atteints
 * s'ouvrent ; les autres restent scellés, sans titre.
 * Les textes sont dans TEXTES.sommaire.
 */

import { confirmButton } from "../core/confirm.js";
import { byId, h } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { hideOverlay, showOverlay } from "../core/overlay.js";

const ICONS = {
    intro: "🚓", appartement: "🛋️", pc: "💻", parc: "🕊️", bibliotheque: "📚",
    cinema: "🎬", metro: "🚇", qg: "🏃", direction: "🪑"
};

/**
 * @param {object} options
 * @param {() => void} options.onErase Appelé une fois l'effacement confirmé (deux clics).
 */
export function createChaptersScene({ onErase }) {
    const screen = byId("chaptersScreen");
    const list = byId("chaptersList");
    const backButton = byId("chaptersBack");

    let back = null;

    const disarmErase = confirmButton(byId("chaptersErase"), {
        label: t("sommaire.effacer"),
        confirmLabel: t("sommaire.confirmer"),
        onConfirm: onErase
    });

    function close() {
        disarmErase();
        hideOverlay(screen);
    }

    backButton.addEventListener("click", function() {
        close();
        back?.();   // sans retour prévu, l'écran d'en dessous réapparaît
    });

    /**
     * @param {object} options
     * @param {{ id: string, step: string, unlocked: boolean, current: boolean }[]} options.chapters
     * @param {(step: string) => void} options.onPick
     * @param {() => void} [options.onBack]
     */
    function open({ chapters, onPick, onBack }) {
        back = onBack;
        disarmErase();

        let focus = backButton;

        list.replaceChildren(...chapters.map(function(chapter, index) {
            const card = h("button", {
                type: "button",
                class: "chapter-card" + (chapter.current ? " is-current" : ""),
                disabled: !chapter.unlocked,
                "aria-label": chapter.unlocked ? undefined : t("sommaire.verrouille"),
                onClick: () => onPick(chapter.step)
            },
                h("span", { class: "chapter-card-number", text: String(index + 1).padStart(2, "0") }),
                h("span", { class: "chapter-card-icon", "aria-hidden": "true", text: chapter.unlocked ? ICONS[chapter.id] : "🔒" }),
                h("span", { text: chapter.unlocked ? t("sommaire.noms." + chapter.id) : t("sommaire.secret") }),
                chapter.current && h("span", { class: "chapter-card-badge", text: t("sommaire.ici") })
            );

            card.style.setProperty("--i", index);

            if (chapter.current) {
                focus = card;
            }

            return card;
        }));

        showOverlay(screen);
        screen.scrollTop = 0;
        focus.focus({ preventScroll: true });
    }

    return { open, close };
}
