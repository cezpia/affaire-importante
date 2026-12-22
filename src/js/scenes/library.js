/**
 * La grande bibliothèque : plusieurs rayons, un seul permet de décoder le message.
 *
 * Cliquer sur un mauvais rayon ouvre un popup qui explique pourquoi il est
 * super... mais inutile ici. Le bon rayon propose « Y aller » ou « Retour ».
 *
 * Les rayons viennent de TEXTES.bibliotheque.rayons (ajouter / retirer une
 * entrée suffit) ; chaque entrée choisit son
 * meuble (clé `meuble`) et les livres sont dessinés au hasard par ce fichier.
 */

import { byId, h } from "../core/dom.js";
import { TEXTES } from "../data/textes.js";

const COLORS = ["#a8434f", "#3f6b8f", "#4f7d4a", "#c08a3e", "#6d4f8c", "#2f7c7a", "#9a5b36", "#c9b08a"];

// Un meuble différent par rayon (la clé `meuble` dans les textes ; son dessin est dans library.css).
// shelves : nombre d'étagères ; books : livres par étagère
const FURNITURE = {
    arche:     { shelves: 4, books: 14 },
    large:     { shelves: 3, books: 18 },
    pignon:    { shelves: 5, books: 11 },
    ancienne:  { shelves: 4, books: 18 },
    buffet:    { shelves: 3, books: 13 },
    escalier:  { shelves: 4, books: 10 },
    caisses:   { shelves: 2, books: 16 },
    ronde:     { shelves: 3, books: 15 }
};

function pick(min, range) {
    return (min + Math.random() * range).toFixed(0);
}

function books(furniture) {
    return Array.from({ length: furniture.shelves }, function() {
        const shelf = h("span", { class: "library-shelf" });

        for (let i = 0; i < furniture.books; i++) {
            const book = h("span", { class: "library-book" });

            book.style.width = pick(6, 8) + "px";
            book.style.height = pick(58, 36) + "%";
            book.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];

            // De temps en temps un livre penché, ou un trou dans la rangée
            if (Math.random() < 0.08) {
                book.classList.add("is-leaning");
            } else if (Math.random() < 0.05) {
                book.style.visibility = "hidden";
            }

            shelf.append(book);
        }

        return shelf;
    });
}

/**
 * @param {object} options
 * @param {() => void} options.onFound Appelé quand le joueur choisit « Y aller » sur le bon rayon.
 */
export function createLibraryScene({ onFound }) {
    const screen = byId("libraryScreen");
    const grid = byId("libraryGrid");
    const popup = byId("libraryPopup");
    const icon = byId("libraryPopupIcon");
    const title = byId("libraryPopupTitle");
    const text = byId("libraryPopupText");
    const goButton = byId("libraryGo");
    const backButton = byId("libraryBack");

    let opener = null;   // le rayon cliqué, qui reprend le focus à la fermeture

    function showPopup(section, button) {
        opener = button;
        icon.textContent = section.icone;
        title.textContent = section.nom;
        text.textContent = section.texte;
        goButton.hidden = !section.bonne;
        popup.hidden = false;
        (section.bonne ? goButton : backButton).focus();
    }

    function closePopup() {
        popup.hidden = true;

        if (opener) {
            opener.focus();
        }
    }

    TEXTES.bibliotheque.rayons.forEach(function(section) {
        const furniture = FURNITURE[section.meuble];
        const button = h("button", { class: "library-case library-case--" + section.meuble, type: "button" });
        const body = h("span", { class: "library-body", "aria-hidden": "true" });

        body.append(...books(furniture));
        button.append(h("span", { class: "library-sign" }, section.icone + " " + section.nom), body);
        button.addEventListener("click", function() {
            showPopup(section, button);
        });
        grid.append(button);
    });

    backButton.addEventListener("click", closePopup);

    goButton.addEventListener("click", function() {
        goButton.disabled = true;
        onFound();
    });

    popup.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            closePopup();
        }
    });

    // Un clic à côté de la fenêtre la ferme aussi
    popup.addEventListener("click", function(event) {
        if (event.target === popup) {
            closePopup();
        }
    });

    function open() {
        opener = null;
        popup.hidden = true;
        goButton.disabled = false;
        screen.classList.add("visible");
    }

    function close() {
        popup.hidden = true;
        screen.classList.remove("visible");
    }

    return { open, close };
}
