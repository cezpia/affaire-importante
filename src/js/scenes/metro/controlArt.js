/**
 * Dessin de la salle de contrôle : tableau électrique, télé éteinte, porte de
 * sortie et pupitre avec le schéma des voies. Deux dispositions : large (PC)
 * et haute (téléphone).
 */

import { line, polygon } from "../../core/svgScene.js";
import { TEXTES } from "../../data/textes.js";
import { drawNetwork } from "./switchPuzzle.js";

// [x, y, largeur, hauteur] en fractions de la scène
const WIDE = {
    floor: 0.73,
    board: [0.07, 0.23, 0.15, 0.4],
    tv: [0.39, 0.07, 0.22, 0.24],
    door: [0.77, 0.21, 0.14, 0.52],
    desk: [0.26, 0.4, 0.46, 0.46]
};

const TALL = {
    floor: 0.61,
    board: [0.06, 0.27, 0.36, 0.22],
    tv: [0.2, 0.07, 0.6, 0.14],
    door: [0.56, 0.27, 0.37, 0.34],
    desk: [0.03, 0.63, 0.94, 0.24]
};

function spot(name, content) {
    return `<g class="metro-spot" data-spot="${name}" role="button" tabindex="0" aria-label="${TEXTES.controle.zones[name]}">${content}</g>`;
}

function rect(x, y, w, h, fill, extra = "") {
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" ${extra}/>`;
}

function room(width, height, floor) {
    const fy = height * floor;
    const inset = width * 0.04;
    let svg = rect(0, 0, width, height, "url(#cWall)");

    // Murs en tôle, rivets, soubassement
    for (let x = inset; x < width - inset; x += 130) {
        svg += line([x, height * 0.05], [x, fy], "rgba(0,0,0,0.3)", 3);
        svg += [0.09, 0.4, 0.68].map((y) => `<circle cx="${x + 12}" cy="${height * y}" r="4" fill="#56707a"/>`).join("");
    }

    svg += rect(0, fy - height * 0.09, width, height * 0.09, "#1b2a30") + line([0, fy - height * 0.09], [width, fy - height * 0.09], "#5d7d84", 4);

    // Sol en damier qui fuit, côtés et plafond
    svg += rect(0, fy, width, height - fy, "url(#cFloor)");

    for (let i = -8; i <= 8; i++) {
        svg += line([width / 2 + i * width * 0.07, fy], [width / 2 + i * width * 0.16, height], "rgba(0,0,0,0.35)", 2);
    }

    for (let k = 0.1; k < 1; k += 0.24) {
        svg += line([0, fy + (height - fy) * k * k], [width, fy + (height - fy) * k * k], "rgba(0,0,0,0.35)", 2);
    }

    svg += polygon([[0, 0], [inset, height * 0.05], [inset, fy], [0, fy + height * 0.07]], "rgba(0,0,0,0.4)");
    svg += polygon([[width, 0], [width - inset, height * 0.05], [width - inset, fy], [width, fy + height * 0.07]], "rgba(0,0,0,0.4)");
    svg += polygon([[0, 0], [width, 0], [width - inset, height * 0.05], [inset, height * 0.05]], "#0c1216");

    // Tuyaux au plafond
    svg += line([0, height * 0.035], [width, height * 0.035], "#6a4a34", 14) + line([0, height * 0.062], [width, height * 0.062], "#3f5a60", 8);

    return svg;
}

function electricBoard([x, y, w, h]) {
    let svg = line([x + w / 2, 0], [x + w / 2, y], "#1a1a1e", 14);

    svg += rect(x, y, w, h, "#7b868c", 'rx="6" stroke="#2c3338" stroke-width="5"');
    svg += rect(x + w * 0.07, y + h * 0.06, w * 0.86, h * 0.88, "#606b72", 'stroke="#41494f" stroke-width="3"');

    // Disjoncteurs, voyants et panneau danger
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
            const bx = x + w * (0.14 + col * 0.19);
            const by = y + h * (0.3 + row * 0.17);

            svg += rect(bx, by, w * 0.13, h * 0.12, "#20262b", 'rx="3"');
            svg += rect(bx + w * 0.035, by + h * ((row + col) % 3 ? 0.015 : 0.06), w * 0.06, h * 0.045, "#d7d2c4");
        }
    }

    // La rouge et la jaune sont éteintes ; la verte clignote, avec son halo
    [["#4a2326", 0.2], ["#4d4022", 0.35], ["#1f4a31", 0.5]].forEach(function([color, k]) {
        svg += `<circle cx="${x + w * k}" cy="${y + h * 0.84}" r="${w * 0.04}" fill="${color}"/>`;
    });

    const green = `cx="${x + w * 0.5}" cy="${y + h * 0.84}"`;
    svg += `<g class="metro-board-led" fill="#59d985"><circle ${green} r="${w * 0.085}" opacity="0.3"/><circle ${green} r="${w * 0.04}"/></g>`;

    const cx = x + w * 0.5;
    const cy = y + h * 0.17;
    const s = w * 0.13;

    svg += polygon([[cx, cy - s], [cx + s, cy + s * 0.7], [cx - s, cy + s * 0.7]], "#f0c53a", 'stroke="#1b1b1b" stroke-width="3"');
    svg += `<path d="M${cx + s * 0.1} ${cy - s * 0.45}l${-s * 0.3} ${s * 0.6}h${s * 0.24}l${-s * 0.1} ${s * 0.45}l${s * 0.34} ${-s * 0.65}h${-s * 0.24}z" fill="#1b1b1b"/>`;

    return spot("board", svg);
}

function television([x, y, w, h]) {
    const svg =
        line([x + w / 2, 0], [x + w / 2, y], "#20262b", 16) +
        rect(x, y, w, h, "#2a2c33", 'rx="14" stroke="#0e0f12" stroke-width="5"') +
        rect(x + w * 0.06, y + h * 0.09, w * 0.76, h * 0.8, "url(#cTv)", 'rx="18"') +
        // reflet sur l'écran éteint
        polygon([[x + w * 0.12, y + h * 0.16], [x + w * 0.34, y + h * 0.16], [x + w * 0.16, y + h * 0.62], [x + w * 0.1, y + h * 0.62]], "#ffffff", 'opacity="0.07"') +
        [0.28, 0.48].map((k) => `<circle cx="${x + w * 0.91}" cy="${y + h * k}" r="${h * 0.055}" fill="#6d7079"/>`).join("") +
        `<circle cx="${x + w * 0.91}" cy="${y + h * 0.8}" r="${h * 0.02}" fill="#4a2326"/>`;

    return spot("tv", svg);
}

function exitDoor([x, y, w, h], ready) {
    const svg =
        rect(x - 8, y - 8, w + 16, h + 8, "#10171b") +
        rect(x, y, w, h, "#4d6a70", 'stroke="#26363b" stroke-width="4"') +
        rect(x + w * 0.22, y + h * 0.09, w * 0.56, h * 0.2, "#0d0a14", 'stroke="#8ba3a8" stroke-width="4" rx="6"') +
        line([x + w * 0.12, y + h * 0.56], [x + w * 0.88, y + h * 0.56], "#c3c9cc", 9, 'stroke-linecap="round"') +
        rect(x + w * 0.1, y + h * 0.84, w * 0.8, h * 0.11, "#3b535a") +
        rect(x + w * 0.2, y - h * 0.11, w * 0.6, h * 0.075, ready ? "#1fa463" : "#12804a", 'rx="4"') +
        `<text x="${x + w / 2}" y="${y - h * 0.058}" text-anchor="middle" font-size="${h * 0.042}" font-weight="700" font-family="var(--font-os)" fill="#fff">${TEXTES.controle.sortie}</text>`;

    return spot("exit", svg);
}

function desk([x, y, w, h], { switches, solved, train }) {
    const top = h * 0.66;
    let svg =
        // caisson du pupitre
        rect(x + w * 0.05, y + top, w * 0.9, h - top, "#2b3a41", 'stroke="#121a1e" stroke-width="4"') +
        // écran mural du schéma
        rect(x, y, w, top, "#3b4a52", 'rx="12" stroke="#141c20" stroke-width="5"') +
        rect(x + w * 0.04, y + top * 0.07, w * 0.92, top * 0.86, "#06151a", 'rx="6"') +
        `<svg class="network is-mini" x="${x + w * 0.05}" y="${y + top * 0.09}" width="${w * 0.9}" height="${top * 0.82}" viewBox="0 0 400 300">${drawNetwork(switches, solved, train)}</svg>` +
        // tablette et ses boutons
        polygon([[x, y + top + h * 0.02], [x + w, y + top + h * 0.02], [x + w * 1.02, y + h * 0.84], [x - w * 0.02, y + h * 0.84]], "#55666e", 'stroke="#19242a" stroke-width="4"');

    const colors = ["#e2574c", "#e9b949", "#59d985"];

    colors.forEach(function(color, i) {
        const cx = x + w * (0.25 + i * 0.25);

        svg += `<ellipse cx="${cx}" cy="${y + h * 0.77}" rx="${w * 0.043}" ry="${h * 0.028}" fill="#1b262c"/>`;
        svg += `<ellipse cx="${cx}" cy="${y + h * 0.752}" rx="${w * 0.034}" ry="${h * 0.022}" fill="${color}"/>`;
    });

    return spot("panel", svg);
}

export function drawControlRoom(width, height, puzzle) {
    const layout = width > height ? WIDE : TALL;
    const scaled = ([x, y, w, h]) => [x * width, y * height, w * width, h * height];

    return `<defs>
        <linearGradient id="cWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2e36"/><stop offset="0.6" stop-color="#3a5861"/><stop offset="1" stop-color="#22363d"/></linearGradient>
        <linearGradient id="cFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1820"/><stop offset="1" stop-color="#3a3440"/></linearGradient>
        <radialGradient id="cTv" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#27343a"/><stop offset="1" stop-color="#05080a"/></radialGradient>
        <radialGradient id="cLamp"><stop offset="0" stop-color="#ffe7b0" stop-opacity="0.22"/><stop offset="1" stop-color="#ffe7b0" stop-opacity="0"/></radialGradient>
    </defs>` +
        room(width, height, layout.floor) +
        `<ellipse cx="${width / 2}" cy="${height * 0.3}" rx="${width * 0.6}" ry="${height * 0.5}" fill="url(#cLamp)"/>` +
        television(scaled(layout.tv)) +
        electricBoard(scaled(layout.board)) +
        exitDoor(scaled(layout.door), puzzle.solved) +
        desk(scaled(layout.desk), puzzle);
}
