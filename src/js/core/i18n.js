/**
 * Lecture des textes du jeu et remplissage du HTML.
 *
 * Le HTML référence un texte par un chemin pointé dans TEXTES :
 *   data-text="avis.titre"            -> textContent
 *   data-text-html="avis.texte"       -> innerHTML (contenu de confiance, voir textes.js)
 *   data-text-alt="dialogue.locuteur" -> attribut alt
 *   data-text-aria="aria.fermer"      -> attribut aria-label
 */

import { TEXTES } from "../data/textes.js";

/**
 * Renvoie la valeur de TEXTES au chemin donné (ex. "os.corbeille.consigne").
 * @param {string} path
 * @returns {any}
 */
export function t(path) {
    let value = TEXTES;

    for (const key of path.split(".")) {
        if (value === undefined || value === null || !(key in Object(value))) {
            throw new Error(`Texte manquant : ${path}`);
        }

        value = value[key];
    }

    return value;
}

/** Remplit tous les éléments marqués data-text*. */
export function applyTexts() {
    document.title = TEXTES.titrePage;

    document.querySelectorAll("[data-text]").forEach(function(element) {
        element.textContent = t(element.dataset.text);
    });

    document.querySelectorAll("[data-text-html]").forEach(function(element) {
        element.innerHTML = t(element.dataset.textHtml);
    });

    document.querySelectorAll("[data-text-alt]").forEach(function(element) {
        element.alt = t(element.dataset.textAlt);
    });

    document.querySelectorAll("[data-text-aria]").forEach(function(element) {
        element.setAttribute("aria-label", t(element.dataset.textAria));
    });
}
