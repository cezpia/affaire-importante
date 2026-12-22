/**
 * Les codes expliqués dans les livres : comment encoder une lettre, et comment
 * écrire un mot entier. Les pages des livres (bookPages.js) sont calculées
 * d'ici (les textes d'explication sont dans TEXTES.etagere.livres).
 */

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Braille : les points de chaque lettre (1-2-3 à gauche, 4-5-6 à droite)
const BRAILLE = [
    "1", "12", "14", "145", "15", "124", "1245", "125", "24", "245", "13", "123", "134",
    "1345", "135", "1234", "12345", "1235", "234", "2345", "136", "1236", "2456", "1346", "13456", "1356"
];

// Hiéroglyphes : un signe égyptien par lettre (correspondance adaptée à notre alphabet)
const HIEROGLYPHS = [
    0x1313F, 0x130C0, 0x1337F, 0x130A7, 0x1309D, 0x13191, 0x133BC, 0x13254, 0x131CB, 0x13193, 0x133A1, 0x130ED, 0x13153,
    0x13216, 0x1336F, 0x132AA, 0x1320E, 0x1308B, 0x132F4, 0x133CF, 0x133F2, 0x13199, 0x13171, 0x1340D, 0x131CC, 0x13283
];

const MORSE = [
    ".-", "-...", "-.-.", "-..", ".", "..-.", "--.", "....", "..", ".---", "-.-", ".-..", "--",
    "-.", "---", ".--.", "--.-", ".-.", "...", "-", "..-", "...-", ".--", "-..-", "-.--", "--.."
];

const rank = function(letter) { return ALPHABET.indexOf(letter.toUpperCase()); };

export const CODES = {
    morse: {
        letter: function(l) { return MORSE[rank(l)].replace(/\./g, "•").replace(/-/g, "—"); },
        separator: " / "
    },
    hexa: {
        letter: function(l) { return l.charCodeAt(0).toString(16).toUpperCase(); },
        separator: " "
    },
    hiero: {
        letter: function(l) { return String.fromCodePoint(HIEROGLYPHS[rank(l)]); },
        separator: " "
    },
    binaire: {
        letter: function(l) { return l.charCodeAt(0).toString(2).padStart(8, "0"); },
        separator: " "
    },
    atbash: {
        letter: function(l) { return ALPHABET[25 - rank(l)]; },
        separator: ""
    },
    braille: {
        // Caractère Unicode : le bit n-1 représente le point n
        letter: function(l) {
            return String.fromCharCode(0x2800 + Array.from(BRAILLE[rank(l)]).reduce(function(bits, dot) {
                return bits | (1 << (dot - 1));
            }, 0));
        },
        separator: " "
    }
};

/** Encode un mot dans le code demandé (hexa et binaire acceptent tout caractère ASCII). */
export function encode(code, word) {
    return Array.from(word, CODES[code].letter).join(CODES[code].separator);
}
