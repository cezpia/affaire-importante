/**
 * Données de la carte de la ville (coordonnées en unités de dessin SVG).
 */

export const ROUTE_DURATION_MS = 5000;

const APARTMENT = { x: 220, y: 160 };
const PARK = { x: 780, y: 440 };
const LIBRARY = { x: 620, y: 80 };
const CINEMA = { x: 260, y: 320 };

/**
 * Les trajets du jeu.
 *   path   : itinéraire (le long des rues), qui part de `start`
 *   pins   : épingles affichées ; `label` = clé dans TEXTES.carte, `width` = largeur de l'étiquette
 *   center : centre du cadrage (la taille minimale à montrer est commune)
 */
export const TRIPS = {
    parc: {
        path: "M220 160 H400 V320 H620 V440 H780",
        start: APARTMENT,
        pins: [
            { point: APARTMENT, label: "depart", width: 140 },
            { point: PARK, label: "arrivee", width: 190 }
        ],
        center: { x: 515, y: 265 }
    },
    bibliotheque: {
        path: "M780 440 H800 V320 H620 V80",
        start: PARK,
        pins: [
            { point: APARTMENT, label: "depart", width: 140 },
            { point: PARK, label: "arrivee", width: 190 },
            { point: LIBRARY, label: "bibliotheque", width: 150 }
        ],
        center: { x: 515, y: 250 }
    },
    cinema: {
        path: "M620 80 H400 V320 H260",
        start: LIBRARY,
        pins: [
            { point: APARTMENT, label: "depart", width: 140 },
            { point: PARK, label: "arrivee", width: 190 },
            { point: LIBRARY, label: "bibliotheque", width: 150 },
            { point: CINEMA, label: "cinema", width: 110 }
        ],
        center: { x: 450, y: 250 }
    }
};

export const VIEW_MIN_WIDTH = 920;
export const VIEW_MIN_HEIGHT = 560;

// Lignes de la ville : les rues passent par ces coordonnées.
// La ville continue au-delà du trajet pour remplir les écrans verticaux.
export const GRID_X = [-1200, -900, -600, -300, 0, 90, 260, 400, 620, 800, 1000, 1200, 1500, 1800, 2200];
export const GRID_Y = [-1400, -1000, -700, -400, -200, 0, 80, 160, 320, 440, 560, 700, 900, 1100, 1400, 1800];

// Écart entre une rue et les bâtiments
export const BLOCK_INSET = 13;

/**
 * Noms des rues principales. Clé = "h" + y (rue horizontale) ou "v" + x (verticale).
 *   name  : clé dans TEXTES.carte.rues
 *   pos   : endroit où le nom commence, le long de la rue
 *   major : avenue (chaussée jaune, dessinée par-dessus les autres rues)
 */
export const STREET_NAMES = {
    "h-1400": { name: "erables", pos: 200 },
    "h-1000": { name: "boulevardPasteur", pos: 350 },
    "h-700": { name: "chenes", pos: 150 },
    "h-400": { name: "moulin", pos: 700 },
    "h-200": { name: "voltaire", pos: 120 },
    "h0": { name: "jaures", pos: 250 },
    "h80": { name: "peupliers", pos: 600 },
    "h160": { name: "lilas", pos: 560 },
    "h320": { name: "canal", major: true, pos: 700 },
    "h440": { name: "platanes", pos: 60 },
    "h560": { name: "gambetta", pos: 150 },
    "h700": { name: "bouleaux", pos: 620 },
    "h900": { name: "seine", pos: 250 },
    "h1100": { name: "berlioz", pos: 700 },
    "h1400": { name: "tilleuls", pos: 400 },
    "v-1200": { name: "moliere", pos: 0 },
    "v-900": { name: "foch", pos: -600 },
    "v-600": { name: "ruePasteur", pos: -200 },
    "v-300": { name: "gare", pos: -100 },
    "v0": { name: "descartes", pos: 600 },
    "v90": { name: "marche", pos: 500 },
    "v260": { name: "carnot", pos: 900 },
    "v400": { name: "victorHugo", pos: 400 },
    "v620": { name: "sainteAnne", major: true, pos: 480 },
    "v800": { name: "ecoles", pos: -300 },
    "v1000": { name: "haussmann", pos: 600 },
    "v1200": { name: "zola", pos: 100 },
    "v1500": { name: "cerisiers", pos: 400 },
    "v1800": { name: "ampere", pos: 0 }
};

// Arbres du parc des Pigeons : [x, y, rayon]
export const PIGEON_PARK_TREES = [
    [670, 480, 9], [712, 500, 11], [760, 482, 8], [830, 470, 10], [900, 492, 9],
    [860, 540, 12], [700, 560, 10], [790, 575, 9], [920, 555, 11], [655, 530, 8]
];

// Parcs décoratifs : [x, y, largeur, hauteur, graine de placement des arbres]
export const DECORATIVE_PARKS = [
    [413, -687, 194, 274, 101],
    [633, -687, 154, 274, 201],
    [813, 713, 174, 174, 301],
    [103, 573, 144, 114, 401]
];

// Lacs : [cx, cy, rx, ry, clé dans TEXTES.carte.lieux]
export const LAKES = [
    [900, 40, 80, 26, "pins"],
    [175, -550, 60, 40, "cygnes"],
    [175, 1000, 65, 40, "roseaux"]
];
