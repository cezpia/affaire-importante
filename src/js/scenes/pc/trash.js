/**
 * Corbeille : le joueur y retrouve (et restaure) le fichier secret.
 */

import { byId } from "../../core/dom.js";
import { t } from "../../core/i18n.js";

/**
 * @param {object} options
 * @param {() => void} options.onRestore Appelé quand le fichier est restauré
 *        (le bureau y ajoute alors l'icône du fichier).
 */
export function createTrashApp({ onRestore }) {
    const secretFile = byId("trashSecret");
    const status = byId("trashStatus");
    const restoreButton = byId("restoreBtn");

    let selected = false;
    let restored = false;

    secretFile.addEventListener("click", function() {
        selected = !selected;
        secretFile.classList.toggle("is-selected", selected);

        // RESTAURER n'apparaît que si un fichier est sélectionné
        restoreButton.hidden = !selected;
    });

    restoreButton.addEventListener("click", function() {
        if (restored) {
            status.textContent = t("os.corbeille.vide");
            return;
        }

        if (!selected) {
            status.textContent = t("os.corbeille.selectionne");
            return;
        }

        restored = true;

        restoreButton.hidden = true;
        secretFile.parentElement.remove();
        status.textContent = t("os.corbeille.restaure");

        onRestore();
    });
}
