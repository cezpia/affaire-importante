/**
 * Dessin de l'intérieur de la rame, vu depuis la banquette d'en face : portes
 * au centre, fenêtres où défile le tunnel, sièges, barres et néons. Derrière
 * les portes : l'arrivée au QG de la Mafiabey.
 *
 * `.ride-tunnel` est déplacé par ride.js, `.ride-leaf` par le CSS (ouverture).
 */

import { TEXTES } from "../../data/textes.js";

export const TUNNEL_PERIOD = 460;   // écart entre deux lampes du tunnel

const FLOOR = 800;

function rect(x, y, w, h, fill, extra = "") {
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" ${extra}/>`;
}

/** Une vitre : le tunnel noir, ses lampes et ses câbles, découpés à sa forme. */
function view(id, x, y, w, h, width) {
    let lamps = "";

    for (let lx = -TUNNEL_PERIOD; lx < width + TUNNEL_PERIOD * 2; lx += TUNNEL_PERIOD) {
        lamps += rect(lx, y, 22, h, "#1d1928");
        lamps += `<ellipse cx="${lx + 190}" cy="${y + h * 0.3}" rx="80" ry="46" fill="url(#rLamp)"/>`;
        lamps += rect(lx + 162, y + h * 0.29, 56, 9, "#ffe9a8", 'rx="4"');
        lamps += rect(lx + 330, y + h * 0.64, 26, 7, "#ff7a6a", 'rx="3" opacity="0.8"');
    }

    return `<clipPath id="${id}">${rect(x, y, w, h, "#000", 'rx="18"')}</clipPath>
        <g clip-path="url(#${id})">
            ${rect(x, y, w, h, "#07060c")}
            <g class="ride-tunnel">${lamps}</g>
            <path d="M${x} ${y + h * 0.74}h${w}M${x} ${y + h * 0.82}h${w}" stroke="#2b2536" stroke-width="6"/>
            <path d="M${x + w * 0.12} ${y}h${w * 0.16}L${x + w * 0.06} ${y + h}h${-w * 0.1}z" fill="#fff" opacity="0.05"/>
        </g>
        ${rect(x, y, w, h, "none", 'rx="18" stroke="#57616c" stroke-width="12"')}`;
}

/** L'arrivée, visible quand les portes s'ouvrent. */
function headquarters(x, y, w, h) {
    const mid = x + w / 2;
    const [first, second] = TEXTES.rame.enseigne;

    return rect(x, y, w, h, "url(#rHall)") +
        `<path d="M${x} ${y}h${w * 0.2}q${-w * 0.04} ${h * 0.45} ${-w * 0.2} ${h * 0.62}zM${x + w} ${y}h${-w * 0.2}q${w * 0.04} ${h * 0.45} ${w * 0.2} ${h * 0.62}z" fill="#6e1224"/>` +
        rect(mid - w * 0.36, y + h * 0.12, w * 0.72, h * 0.17, "#140a0e", 'rx="8" stroke="#d9b45a" stroke-width="5"') +
        `<text x="${mid}" y="${y + h * 0.19}" text-anchor="middle" font-family="var(--font-title)" font-weight="700" font-size="${w * 0.11}" fill="#f3d58a">${first}</text>` +
        `<text x="${mid}" y="${y + h * 0.26}" text-anchor="middle" font-family="var(--font-title)" font-weight="700" font-size="${w * 0.1}" fill="#f3d58a">${second}</text>` +
        `<path d="M${mid - w * 0.17} ${y + h * 0.83}L${mid - w * 0.1} ${y + h * 0.4}h${w * 0.2}L${mid + w * 0.17} ${y + h * 0.83}z" fill="#1a0c12"/>` +
        rect(x, y + h * 0.83, w, h * 0.17, "#2a1a1e") +
        `<path d="M${mid - w * 0.14} ${y + h * 0.83}h${w * 0.28}L${mid + w * 0.34} ${y + h}h${-w * 0.68}z" fill="#8d1b30"/>`;
}

function doorway(width, x, y, w, h) {
    const half = w / 2;

    function leaf(side) {
        const lx = side === "left" ? x : x + half;
        const handle = side === "left" ? lx + half - 20 : lx + 10;

        return `<g class="ride-leaf ride-leaf--${side}">
            ${rect(lx, y, half, h, "url(#rSteel)", 'stroke="#3a424c" stroke-width="4"')}
            ${view("rDoor" + side, lx + half * 0.14, y + h * 0.1, half * 0.72, h * 0.42, width)}
            ${rect(lx + 6, y + h * 0.66, half - 12, 26, "#1f8a7a")}
            ${rect(handle, y + h * 0.56, 10, 60, "#2c333b", 'rx="5"')}
        </g>`;
    }

    return `<g class="ride-doorway" role="button" aria-label="${TEXTES.rame.sortir}">
        <clipPath id="rOpening">${rect(x, y, w, h, "#000")}</clipPath>
        <g clip-path="url(#rOpening)">${headquarters(x, y, w, h)}${leaf("left")}${leaf("right")}</g>
        ${rect(x - 9, y - 9, w + 18, h + 9, "none", 'stroke="#48515c" stroke-width="18"')}
        ${rect(x - 9, y - 58, w + 18, 40, "#0c0d12", 'rx="6"')}
        <text x="${x + half}" y="${y - 30}" text-anchor="middle" font-family="var(--font-code)" font-weight="700" font-size="${Math.min(24, w * 0.09)}" fill="#ffae3d">${TEXTES.rame.afficheur}</text>
    </g>`;
}

/** Banquette et vitres d'un côté des portes, de x à x + w. */
function side(width, id, x, w) {
    const count = w > 340 ? 2 : 1;
    const each = (w - 20 * (count - 1)) / count;
    let svg = "";

    for (let i = 0; i < count; i++) {
        svg += view(id + i, x + i * (each + 20), 215, each, 300, width);
    }

    const seats = Math.max(1, Math.round(w / 120));
    const seat = w / seats;

    for (let i = 0; i < seats; i++) {
        const sx = x + i * seat + 5;

        svg += rect(sx, 565, seat - 10, 125, "#2b63a8", 'rx="24" stroke="#163a68" stroke-width="4"');
        svg += rect(sx - 2, 682, seat - 6, 44, "#3b7bc4", 'rx="14" stroke="#163a68" stroke-width="4"');
        svg += rect(sx + seat * 0.14, 582, 10, 66, "#fff", 'rx="5" opacity="0.14"');
    }

    return svg + rect(x, 726, w, FLOOR - 726, "#39424c") + rect(x, 726, w, 10, "#20262d");
}

export function drawRide(width) {
    const door = Math.min(width * 0.46, 360);
    const left = (width - door) / 2;
    const flank = left - 62;
    let svg = `<defs>
        <linearGradient id="rWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c6c3cf"/><stop offset="1" stop-color="#8b8898"/></linearGradient>
        <linearGradient id="rSteel" x1="0" x2="1"><stop offset="0" stop-color="#9aa5b0"/><stop offset="0.5" stop-color="#c9d1d9"/><stop offset="1" stop-color="#8d97a3"/></linearGradient>
        <linearGradient id="rHall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1420"/><stop offset="1" stop-color="#7a4a3a"/></linearGradient>
        <radialGradient id="rLamp"><stop offset="0" stop-color="#ffdc8a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffdc8a" stop-opacity="0"/></radialGradient>
    </defs>`;

    svg += rect(0, 0, width, FLOOR, "url(#rWall)") + rect(0, FLOOR, width, 200, "#2b2a33");

    // Sol strié et plafond à néons
    for (let i = -10; i <= 10; i++) {
        svg += `<path d="M${width / 2 + i * 90} ${FLOOR}L${width / 2 + i * 170} 1000" stroke="#1d1c24" stroke-width="4"/>`;
    }

    svg += rect(0, 0, width, 100, "#58545f");

    // Néons : le tube éteint, et par-dessus sa lumière (qui seule clignote)
    [0.08, 0.58].forEach(function(x) {
        svg += rect(width * x, 36, width * 0.34, 22, "#3a3742", 'rx="11"') +
            rect(width * x, 36, width * 0.34, 22, "#f4f7ff", 'rx="11" class="ride-neon"');
    });

    if (flank > 40) {
        svg += side(width, "rLeft", 28, flank) + side(width, "rRight", width - 28 - flank, flank);
    }

    svg += doorway(width, left, 195, door, FLOOR - 195);

    // Barre haute, poignées et barres verticales
    svg += rect(0, 118, width, 10, "#e2b93b");

    for (let x = 50; x < width; x += 130) {
        if (x < left - 30 || x > left + door + 30) {
            svg += `<g class="ride-strap"><path d="M${x} 126v52" stroke="#3b3742" stroke-width="7"/><circle cx="${x}" cy="196" r="19" fill="none" stroke="#3b3742" stroke-width="8"/></g>`;
        }
    }

    [left - 30, left + door + 30].forEach(function(x) {
        svg += rect(x - 6, 100, 12, FLOOR - 100 + 40, "#e2b93b", 'rx="6"') + rect(x - 3, 100, 3, FLOOR - 60, "#fff0a8");
    });

    return svg;
}
