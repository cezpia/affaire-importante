/**
 * Partie 2 : le PC de Lilith (faux OS "LilithOS").
 *
 * Ce module assemble le bureau : icônes, horloge, gestionnaire de fenêtres
 * et applications (email, corbeille, navigateur, bloc-notes).
 */

import { byId, h } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { createBrowserApp } from "./browser.js";
import { createEmailApp } from "./email.js";
import { createTrashApp } from "./trash.js";
import { createWindowManager } from "./windows.js";

const CLOCK_REFRESH_MS = 30000;

/**
 * @param {object} options
 * @param {() => void} options.onLeave Appelé quand le joueur quitte le PC (vers la carte).
 * @param {(flag: "captcha"|"fileRestored") => void} options.onProgress À sauvegarder.
 */
export function createPcScene({ onLeave, onProgress }) {
    const root = byId("pcOs");
    const desktop = byId("osDesktop");
    const icons = byId("osIcons");
    const clock = byId("osClock");

    const windows = createWindowManager({ desktop, taskbar: byId("osTasks") });
    const email = createEmailApp();
    const browser = createBrowserApp({ onEnterPark: onLeave, onCaptcha: () => onProgress("captcha") });

    let selectedIcon = null;
    let clockTimer = null;

    /* ---------- Icônes du bureau ---------- */

    function selectIcon(icon) {
        if (selectedIcon) {
            selectedIcon.classList.remove("is-selected");
        }

        selectedIcon = icon;

        if (icon) {
            icon.classList.add("is-selected");
        }
    }

    // Un simple clic (ou un tap) sélectionne l'icône et ouvre l'application
    function bindIcon(icon) {
        icon.addEventListener("click", function() {
            selectIcon(icon);
            windows.open(icon.dataset.app);
        });
    }

    desktop.querySelectorAll(".os-icon").forEach(bindIcon);

    desktop.addEventListener("click", function(event) {
        if (event.target === desktop) {
            selectIcon(null);
        }
    });

    // Fichier secret restauré : son icône apparaît sur le bureau
    function addSecretFileIcon() {
        const icon = h("button", { type: "button", class: "os-icon", dataset: { app: "note" } },
            h("span", { class: "os-icon-img", "aria-hidden": "true", text: "📄" }),
            h("span", { class: "os-icon-label", text: t("os.corbeille.iconeSecret") })
        );

        icons.appendChild(icon);
        bindIcon(icon);
    }

    const trash = createTrashApp({
        onRestore() {
            addSecretFileIcon();
            onProgress("fileRestored");
        }
    });

    /* ---------- Horloge ---------- */

    function updateClock() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");

        clock.textContent = hours + ":" + minutes;
    }

    return {
        resetCaptcha: browser.resetCaptcha,
        /** Partie reprise : remet ce qui avait été accompli sur le PC. */
        restore(flags) {
            if (flags.captcha) {
                browser.restoreCaptcha();
            }

            if (flags.fileRestored) {
                trash.restore();
            }
        },
        open() {
            root.hidden = false;

            updateClock();
            clearInterval(clockTimer);
            clockTimer = setInterval(updateClock, CLOCK_REFRESH_MS);

            email.render();
            browser.reset();
        },
        close() {
            clearInterval(clockTimer);
            browser.close();
            root.hidden = true;
        }
    };
}
