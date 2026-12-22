/**
 * Le contenu des six livres : des pages de manuel ou d'encyclopédie, chacune avec
 * son plan. BOOK_PAGES[code](book) renvoie [page de gauche, page de droite].
 * Textes : TEXTES.etagere.livres. Correspondances : codes.js.
 */

import { h } from "../core/dom.js";
import { ALPHABET, CODES } from "./codes.js";

const title = function(book) { return h("h3", { id: "bookTitle" }, book.titre); };
const p = function(className, text) { return h("p", { class: className }, text); };
const heading = function(text) { return h("h4", {}, text); };

/* Une rubrique : intertitre + paragraphe */
const section = function(part) { return h("section", {}, heading(part.titre), p("", part.texte)); };

/* Une correspondance directe lettre -> code */
function pairs(code, className, from, to) {
    return h("ul", { class: className }, ...Array.from(ALPHABET.slice(from, to), function(letter) {
        return h("li", {}, h("b", {}, letter), h("span", {}, CODES[code].letter(letter)));
    }));
}

/* La même table en deux colonnes (A-M, N-Z) */
function twoColumns(code, className) {
    return h("div", { class: "two-columns" }, pairs(code, className, 0, 13), pairs(code, className, 13, 26));
}

/* Morse : article d'encyclopédie */
function morse(book) {
    return [
        [title(book), ...book.rubriques.map(section)],
        [heading(book.table), twoColumns("morse", "morse-list")]
    ];
}

/* Une tranche continue de la table ASCII, sans trou (codes `from` à `to` compris),
   dans un tableau à 4 colonnes qui se lisent de haut en bas */
function asciiTable(from, to, space) {
    const columns = 4;
    const rows = Math.ceil((to - from + 1) / columns);

    return h("table", { class: "hexa-table" }, h("tbody", {}, ...Array.from({ length: rows }, function(_, row) {
        const cells = [];

        for (let column = 0; column < columns; column++) {
            const code = from + column * rows + row;
            const sign = code <= to ? String.fromCharCode(code) : "";
            // L'espace ne se voit pas : on écrit son nom
            const label = sign === " " ? h("small", {}, space) : sign;

            cells.push(h("th", {}, label), h("td", {}, sign && CODES.hexa.letter(sign)));
        }

        return h("tr", {}, ...cells);
    })));
}

/* ASCII : documentation technique à sections numérotées */
function hexa(book) {
    return [
        [title(book), ...book.rubriques.map(section)],
        [heading(book.table), asciiTable(0x20, 0x5F, book.espace)]
    ];
}

/* Hiéroglyphes : catalogue de musée, une notice et des vignettes */
function hiero(book) {
    const cards = function(from, to) {
        return h("ul", { class: "hiero-cards" }, ...Array.from(ALPHABET.slice(from, to), function(letter) {
            return h("li", {}, h("span", {}, CODES.hiero.letter(letter)), h("b", {}, letter));
        }));
    };

    return [
        [title(book), ...book.rubriques.map(section)],
        [heading(book.table), cards(0, 26)]
    ];
}

/* Binaire : cours, avec le poids de chaque bit */
function binaire(book) {
    const byte = h("table", { class: "binaire-byte" },
        h("tbody", {},
            h("tr", {}, ...Array.from(CODES.binaire.letter("A"), function(bit, i) { return h("th", {}, String(128 >> i)); })),
            h("tr", {}, ...Array.from(CODES.binaire.letter("A"), function(bit) { return h("td", {}, bit); }))));

    return [
        [title(book), ...book.rubriques.map(section), byte, p("binaire-sum", book.calcul)],
        [heading(book.table), pairs("binaire", "binaire-list", 0, 26)]
    ];
}

/* Atbash : notice de dictionnaire */
function atbash(book) {
    return [
        [title(book), p("atbash-nature", book.nature), ...book.sens.map(function(text, i) {
            return h("p", { class: "atbash-sense" }, h("b", {}, (i + 1) + ". "), text);
        })],
        [heading(book.table), pairs("atbash", "atbash-list", 0, 13)]
    ];
}

/* La cellule braille : 2 colonnes de 3 points, ceux de la lettre sont pleins */
function brailleCell(letter) {
    const bits = CODES.braille.letter(letter).charCodeAt(0) - 0x2800;

    return h("span", { class: "braille-cell", "aria-hidden": "true" }, ...[0, 3, 1, 4, 2, 5].map(function(bit) {
        return h("i", { class: bits & (1 << bit) ? "is-on" : "" });
    }));
}

/* Braille : manuel d'apprentissage, la cellule puis l'alphabet en vignettes */
function braille(book) {
    const alphabet = h("ul", { class: "braille-grid" }, ...Array.from(ALPHABET, function(letter) {
        return h("li", {}, brailleCell(letter), h("b", {}, letter));
    }));
    const model = h("div", { class: "braille-model" }, ...["1 4", "2 5", "3 6"].map(function(row) {
        return h("span", {}, row);
    }));

    return [
        [title(book), ...book.rubriques.map(section), model],
        [heading(book.table), alphabet]
    ];
}

export const BOOK_PAGES = { morse, hexa, hiero, binaire, atbash, braille };
