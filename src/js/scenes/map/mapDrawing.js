/**
 * Dessin de la carte : fonctions pures qui renvoient des fragments de SVG.
 * Tout est généré par code (aucune image), de façon déterministe.
 */

import { t } from "../../core/i18n.js";
import {
    BLOCK_INSET,
    DECORATIVE_PARKS,
    GRID_X,
    GRID_Y,
    LAKES,
    PIGEON_PARK_TREES,
    STREET_NAMES
} from "./mapData.js";

/** Nombre "aléatoire" stable : la carte est toujours la même. */
function seededRandom(seed) {
    const x = Math.sin(seed * 12.9898) * 43758.5453;
    return x - Math.floor(x);
}

function circle(cx, cy, r) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#a8d493" stroke="#92c47d" stroke-width="2"/>`;
}

/* ---------- Parcs et lacs ---------- */

// Arbres répartis dans un parc (toujours aux mêmes endroits)
function parkTrees(x, y, width, height, count, seed) {
    let svg = "";

    for (let i = 0; i < count; i++) {
        const radius = 7 + seededRandom(seed + i * 3) * 4;
        const cx = x + radius + seededRandom(seed + i * 3 + 1) * (width - 2 * radius);
        const cy = y + radius + seededRandom(seed + i * 3 + 2) * (height - 2 * radius);

        svg += circle(cx, cy, radius);
    }

    return svg;
}

function park(x, y, width, height, seed) {
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="6" fill="#c8e6b2"/>` +
        parkTrees(x, y, width, height, 9, seed);
}

// Lac (ellipse bleue) avec son nom au centre
function lake(cx, cy, rx, ry, name) {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#aad3df"/>` +
        `<text class="map-lake" x="${cx}" y="${cy + 5}" text-anchor="middle">${name}</text>`;
}

function places() {
    const parks = DECORATIVE_PARKS.map(function([x, y, width, height, seed]) {
        return park(x, y, width, height, seed);
    });

    const lakes = LAKES.map(function([cx, cy, rx, ry, key]) {
        return lake(cx, cy, rx, ry, t("carte.lieux." + key));
    });

    return parks.join("") + lakes.join("");
}

function pigeonPark() {
    return '<rect x="640" y="456" width="300" height="144" rx="6" fill="#c8e6b2"/>' +
        '<path d="M640 520 C720 500 800 540 940 510 M760 456 V600" fill="none" stroke="#f3efe2" stroke-width="6"/>' +
        PIGEON_PARK_TREES.map(function([x, y, r]) {
            return circle(x, y, r);
        }).join("");
}

/* ---------- Bâtiments ---------- */

// Pâtés de maisons : chaque îlot est découpé en bâtiments
function buildings() {
    // Couleurs un peu plus marquées que le terrain, pour que la ville se voie
    const colors = ["#dcd5c3", "#d3ccb8", "#e2dccb", "#cfc8b4"];
    const gap = 5;
    let svg = "";
    let seed = 1;

    for (let i = 0; i < GRID_X.length - 1; i++) {
        for (let j = 0; j < GRID_Y.length - 1; j++) {
            const x0 = GRID_X[i] + BLOCK_INSET;
            const y0 = GRID_Y[j] + BLOCK_INSET;
            const width = GRID_X[i + 1] - BLOCK_INSET - x0;
            const height = GRID_Y[j + 1] - BLOCK_INSET - y0;

            const columns = width > 150 ? 3 : 2;
            const rows = height > 120 ? 2 : 1;

            const buildingWidth = (width - gap * (columns - 1)) / columns;
            const buildingHeight = (height - gap * (rows - 1)) / rows;

            for (let column = 0; column < columns; column++) {
                for (let row = 0; row < rows; row++) {
                    seed++;

                    // Quelques cours et terrains vides
                    if (seededRandom(seed) < 0.12) {
                        continue;
                    }

                    const color = colors[Math.floor(seededRandom(seed * 7) * colors.length)];

                    svg += `<rect x="${x0 + column * (buildingWidth + gap)}" y="${y0 + row * (buildingHeight + gap)}"` +
                        ` width="${buildingWidth}" height="${buildingHeight}" rx="2" fill="${color}" stroke="#d4cdbb" stroke-width="1"/>`;
                }
            }
        }
    }

    return svg;
}

/* ---------- Rues ---------- */

function strokes(paths, border, color, width, borderWidth) {
    const borders = paths.map(function(d) {
        return `<path d="${d}" fill="none" stroke="${border}" stroke-width="${borderWidth}"/>`;
    });

    const roads = paths.map(function(d) {
        return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
    });

    return borders.join("") + roads.join("");
}

// Rues : bordure foncée, puis chaussée (blanche, ou jaune pour les avenues)
function streets() {
    const normal = [];
    const major = [];

    GRID_Y.forEach(function(y) {
        const info = STREET_NAMES["h" + y] || {};
        (info.major ? major : normal).push(`M-2000 ${y} H3000`);
    });

    GRID_X.forEach(function(x) {
        const info = STREET_NAMES["v" + x] || {};
        (info.major ? major : normal).push(`M${x} -2000 V3000`);
    });

    // Les rues normales d'abord, puis les avenues par-dessus
    return strokes(normal, "#d5cfbf", "#ffffff", 16, 22) +
        strokes(major, "#e0b04a", "#fcd96a", 22, 28);
}

// Noms des rues principales, écrits le long de la chaussée
function streetLabels() {
    let svg = "";
    let index = 0;

    for (const [key, info] of Object.entries(STREET_NAMES)) {
        const horizontal = key.charAt(0) === "h";
        const value = key.slice(1);

        // Le tracé commence hors de l'écran (-1500) : le décalage est donc pos + 1500
        const d = horizontal ? `M-1500 ${value} H2500` : `M${value} -1500 V2000`;

        index++;
        svg += `<path id="street-${index}" d="${d}" fill="none"/>`;
        svg += `<text class="map-street" dy="5"><textPath href="#street-${index}" startOffset="${info.pos + 1500}">` +
            `${t("carte.rues." + info.name)}</textPath></text>`;
    }

    return svg;
}

/* ---------- Repères ---------- */

// Épingle rouge dont la pointe est en (x, y). Dessinée en pixels (groupe
// .map-scale) : elle garde la même taille à l'écran quel que soit le cadrage.
function pin({ x, y }) {
    return `<g transform="translate(${x} ${y})"><g class="map-scale">` +
        '<ellipse cx="0" cy="0" rx="7" ry="3" fill="rgba(0,0,0,0.3)"/>' +
        '<path d="M0 0 C-4 -6 -16 -16 -16 -30 A16 16 0 0 1 16 -30 C16 -16 4 -6 0 0 Z" fill="#ea4335" stroke="#ffffff" stroke-width="2"/>' +
        '<circle cx="0" cy="-30" r="6" fill="#ffffff"/>' +
        '</g></g>';
}

// Étiquette blanche au-dessus d'une épingle (même principe : dessinée en pixels)
function pinLabel({ x, y }, width, text) {
    return `<g transform="translate(${x} ${y})"><g class="map-scale">` +
        `<rect x="${-width / 2}" y="-68" width="${width}" height="30" rx="15" fill="#ffffff" stroke="#c9c2b2" stroke-width="1"/>` +
        `<text class="map-label" x="0" y="-48" text-anchor="middle">${text}</text>` +
        '</g></g>';
}

/** Dessine toute la carte et le trajet donné (voir TRIPS) dans l'élément SVG. */
export function drawMap(svg, trip) {
    svg.innerHTML =
        // Terrain
        '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f2efe8"/>' +

        `<g>${buildings()}</g>` +

        // Lacs et parcs décoratifs, puis le parc des Pigeons
        places() +
        pigeonPark() +

        // Rues et noms
        streets() +
        streetLabels() +

        // Trajet : bordure foncée puis trait bleu (animé)
        `<path d="${trip.path}" class="map-route map-route-border"/>` +
        `<path id="mapRoute" d="${trip.path}" class="map-route map-route-line"/>` +

        // Repères
        trip.pins.map(function({ point, label, width }) {
            return pin(point) + pinLabel(point, width, t("carte." + label));
        }).join("") +

        // Point qui suit le trajet
        `<g id="mapDot" transform="translate(${trip.start.x} ${trip.start.y})"><g class="map-scale">` +
        '<circle r="20" fill="#4d8ff5" opacity="0.25"/>' +
        '<circle r="9" fill="#1a73e8" stroke="#ffffff" stroke-width="3"/>' +
        '</g></g>';
}
