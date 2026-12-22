/**
 * Gros plan sur l'étagère du décodage : des livres anonymes et, parmi eux, six
 * livres titrés. Chacun s'ouvre sur une double page qui explique un code, à côté
 * du papier au message codé et d'une zone de réponse.
 *
 * Textes et bonne réponse : TEXTES.etagere. Calcul des codes : codes.js.
 */

import { byId, h } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { TEXTES } from "../data/textes.js";
import { BOOK_PAGES } from "./bookPages.js";
import { encode } from "./codes.js";

const COLORS = ["#8d3a44", "#2f566f", "#3f6540", "#96692f", "#56406f", "#235f5d", "#7a4528", "#8c7a58"];
const BOOKS_PER_PLANK = 2;   // livres titrés par planche
const SOLVED_DELAY_MS = 900;

// Place des livres titrés, planche par planche, pour qu'ils ne soient pas alignés :
// `gaps` = part des livres anonymes avant, entre et après ; `heights` en % de la planche
const PLANK_LAYOUTS = [
    { gaps: [0.5, 2.2, 1], heights: [93, 86] },
    { gaps: [2, 0.7, 0.6], heights: [85, 95] },
    { gaps: [1, 1.1, 2.1], heights: [90, 82] }
];

// La réponse est comparée sans majuscules, accents, espaces ni ponctuation
function normalize(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function filler(share) {
    const group = h("span", { class: "decode-filler", "aria-hidden": "true" });
    group.style.flexGrow = share;

    for (let i = 0; i < 24; i++) {
        const book = h("span", { class: "decode-spine" });

        book.style.width = (16 + Math.random() * 18).toFixed(0) + "px";
        book.style.height = (60 + Math.random() * 30).toFixed(0) + "%";
        book.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
        group.append(book);
    }

    return group;
}

/**
 * @param {object} options
 * @param {() => void} options.onSolved Appelé quand la bonne réponse est entrée.
 */
export function createShelfScene({ onSolved }) {
    const screen = byId("shelfScreen");
    const planks = byId("shelfPlanks");
    const popup = byId("bookPopup");
    const pages = byId("bookPages");
    const closeButton = byId("bookClose");
    const form = byId("answerForm");
    const input = byId("answerInput");
    const feedback = byId("answerFeedback");

    // La plaque reprend celle du bon rayon de la bibliothèque
    const section = TEXTES.bibliotheque.rayons.find(function(rayon) { return rayon.bonne; });

    byId("shelfSign").textContent = section.icone + " " + section.nom;

    let opener = null;
    let solved = false;
    let timer = null;

    function openBook(book, button) {
        opener = button;

        pages.dataset.code = book.code;
        pages.replaceChildren(...BOOK_PAGES[book.code](book).map(function(content) {
            return h("div", { class: "book-page" }, ...content);
        }));

        popup.hidden = false;
        pages.scrollTop = 0;
        closeButton.focus();
    }

    function closeBook() {
        popup.hidden = true;

        if (opener) {
            opener.focus();
        }
    }

    // Les livres titrés, BOOKS_PER_PLANK par planche, noyés dans les autres
    const books = TEXTES.etagere.livres;

    for (let start = 0; start < books.length; start += BOOKS_PER_PLANK) {
        const layout = PLANK_LAYOUTS[(start / BOOKS_PER_PLANK) % PLANK_LAYOUTS.length];
        const plank = h("div", { class: "shelf-plank" }, filler(layout.gaps[0]));

        books.slice(start, start + BOOKS_PER_PLANK).forEach(function(book, k) {
            const button = h("button", { class: "shelf-title-book", type: "button", "data-code": book.code }, h("span", {}, book.titre));

            // Le livre égyptien n'a que des signes sur sa tranche (le titre reste lu par les lecteurs d'écran)
            if (book.code === "hiero") {
                button.setAttribute("aria-label", book.titre);
                button.firstChild.textContent = encode("hiero", "MNA").replace(/ /g, "\n");
            }

            button.style.height = layout.heights[k] + "%";
            button.addEventListener("click", function() {
                openBook(book, button);
            });
            plank.append(button, filler(layout.gaps[k + 1]));
        });

        planks.append(plank);
    }

    closeButton.addEventListener("click", closeBook);

    popup.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            closeBook();
        }
    });

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        if (solved) {
            return;
        }

        solved = normalize(input.value) === normalize(TEXTES.etagere.reponse);
        feedback.textContent = t(solved ? "etagere.juste" : "etagere.faux");
        feedback.classList.toggle("is-right", solved);

        if (solved) {
            timer = setTimeout(onSolved, SOLVED_DELAY_MS);
        }
    });

    function open() {
        solved = false;
        input.value = "";
        feedback.textContent = "";
        popup.hidden = true;
        screen.classList.add("visible");
    }

    function close() {
        clearTimeout(timer);
        popup.hidden = true;
        screen.classList.remove("visible");
    }

    return { open, close };
}
