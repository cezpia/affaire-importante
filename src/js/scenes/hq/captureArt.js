/**
 * Dessin du couloir du QG et de Cezpia, le garde.
 */

import { camera, polygon } from "../../core/svgScene.js";
import { TEXTES } from "../../data/textes.js";

/** Le couloir du QG en perspective : boiseries, portes, appliques, tapis. */
function corridor(width) {
    const mid = width / 2;
    const p = camera({ vx: mid, vy: 420, f: Math.max(430, Math.min(width * 0.62, 720)) });
    const WALL = 1.5;
    const TOP = -1.05;
    const FLOOR = 0.85;
    const NEAR = 0.45;
    const END = 7;
    const quad = (list, fill, extra) => polygon(list.map((point) => p(...point)), fill, extra);

    let svg = quad([[-WALL, TOP, NEAR], [WALL, TOP, NEAR], [WALL, TOP, END], [-WALL, TOP, END]], "#1a0a12") +
        quad([[-WALL, FLOOR, NEAR], [WALL, FLOOR, NEAR], [WALL, FLOOR, END], [-WALL, FLOOR, END]], "#24141a");

    // Dallage en damier
    for (let row = 0; row < 14; row++) {
        for (let column = 0; column < 6; column++) {
            if ((row + column) % 2 === 0) {
                const x = -WALL + column * 0.5;
                const z = NEAR + row * 0.47;

                svg += quad([[x, FLOOR, z], [x + 0.5, FLOOR, z], [x + 0.5, FLOOR, z + 0.47], [x, FLOOR, z + 0.47]], "#3a222a");
            }
        }
    }

    // Tapis rouge à liseré doré
    [[0.62, "#d9ac53"], [0.57, "#7d1a2e"]].forEach(function([half, color]) {
        svg += quad([[-half, FLOOR, NEAR], [half, FLOOR, NEAR], [half, FLOOR, END], [-half, FLOOR, END]], color);
    });

    [-1, 1].forEach(function(side) {
        const x = side * WALL;
        const panel = (z0, z1, y0, y1, fill, extra) => quad([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], fill, extra);

        svg += panel(NEAR, END, TOP, FLOOR, "url(#cWall)") + panel(NEAR, END, 0.25, FLOOR, "#3f1c14") +
            panel(NEAR, END, 0.22, 0.27, "#d9ac53") + panel(NEAR, END, TOP + 0.05, TOP + 0.1, "#d9ac53");

        [1.15, 2.6, 4.3].forEach(function(z) {
            // Porte, son encadrement et sa poignée
            svg += panel(z - 0.05, z + 0.75, -0.6, FLOOR, "#1b0c08") + panel(z, z + 0.7, -0.55, FLOOR, "#5a2a1c") +
                panel(z + 0.1, z + 0.6, -0.45, 0.05, "none", 'stroke="#3a1810" stroke-width="5"') +
                panel(z + 0.1, z + 0.6, 0.18, 0.7, "none", 'stroke="#3a1810" stroke-width="5"') +
                panel(z + 0.56, z + 0.62, 0.08, 0.14, "#e8c76a");

            // Applique entre deux portes, avec son halo
            const [lx, ly] = p(x * 0.97, -0.45, z + 1.05);
            const size = 130 / (z + 1.05);

            svg += `<circle cx="${lx}" cy="${ly}" r="${size * 1.7}" fill="url(#cSpot)"/>
                <path d="M${lx - size * 0.22} ${ly}h${size * 0.44}l${-size * 0.12} ${size * 0.34}h${-size * 0.2}z" fill="#d9ac53"/>
                <circle cx="${lx}" cy="${ly - size * 0.08}" r="${size * 0.17}" fill="#fff2c4"/>`;
        });
    });

    // Au bout : la porte à double battant du chef
    const end = (x0, x1, y0, y1, fill, extra) => quad([[x0, y0, END], [x1, y0, END], [x1, y1, END], [x0, y1, END]], fill, extra);
    const [sx, sy] = p(0, -0.82, END);

    svg += end(-WALL, WALL, TOP, FLOOR, "#2a0f1c") + end(-0.8, 0.8, -0.65, FLOOR, "#d9ac53") +
        end(-0.73, -0.02, -0.58, FLOOR, "#4a1f16") + end(0.02, 0.73, -0.58, FLOOR, "#4a1f16") +
        `<text x="${sx}" y="${sy}" text-anchor="middle" font-family="var(--font-title)" font-weight="700" font-size="17" fill="#f3d58a">${TEXTES.qg.bureau.plaque}</text>`;

    // Caméra de surveillance et son voyant
    const [cx, cy] = p(-WALL * 0.7, TOP + 0.14, 2.2);

    return svg + `<g transform="translate(${cx} ${cy}) rotate(18)">
        <path d="M-6 -40h12v30h-12z" fill="#444050"/><rect x="-34" y="-12" width="70" height="30" rx="8" fill="#5d586b"/>
        <circle cx="40" cy="3" r="13" fill="#14121c"/><circle cx="-20" cy="2" r="5" fill="#ff4d5e"/></g>`;
}

export function drawCapture(width) {
    const mid = width / 2;
    let svg = `<defs>
        <linearGradient id="cWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1424"/><stop offset="1" stop-color="#5d2434"/></linearGradient>
        <radialGradient id="cSpot"><stop offset="0" stop-color="#ffe7a8" stop-opacity="0.5"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${width}" height="1000" fill="#12070d"/>`;

    svg += corridor(width) + `<ellipse cx="${mid}" cy="480" rx="300" ry="420" fill="url(#cSpot)" opacity="0.7"/>`;

    // Cezpia : une armoire à glace en costume, lunettes noires et oreillette
    svg += `<g transform="translate(${mid} 0)">
        <ellipse cy="885" rx="200" ry="26" fill="#000" opacity="0.45"/>
        <path d="M-105 620L-118 870h88L-4 660h8L30 870h88L105 620z" fill="#14121c"/>
        <path d="M-130 870h105v22h-118zM25 870h105l13 22H25z" fill="#08070c"/>
        <path d="M-200 640Q-205 380 -105 345L0 325L105 345Q205 380 200 640L135 650L120 480L115 665H-115L-120 480L-135 650z" fill="#1e1b2b" stroke="#0c0a12" stroke-width="5"/>
        <circle cx="-168" cy="668" r="34" fill="#b98a6c"/><circle cx="168" cy="668" r="34" fill="#b98a6c"/>
        <path d="M-52 338L0 470L52 338z" fill="#e2deec"/>
        <path d="M-48 290H48L52 338Q0 374 -52 338z" fill="#a87a5e"/>
        <path d="M-7 364H7L23 510L0 540L-23 510z" fill="#8d1b30"/>
        <path d="M-52 338L-8 352L-26 372zM52 338L8 352L26 372z" fill="#f3f0f9"/>
        <path d="M-12 350H12L7 367H-7z" fill="#9a1e34"/>
        <rect x="42" y="430" width="104" height="36" rx="5" fill="#e2b93b"/>
        <text x="94" y="455" text-anchor="middle" font-family="var(--font-code)" font-weight="700" font-size="22" fill="#2a1a05">${TEXTES.qg.capture.badge}</text>
        <path d="M-95 190Q-95 90 0 90T95 190Q95 300 0 318Q-95 300 -95 190z" fill="#c4957a"/>
        <path d="M-96 170Q-96 80 0 80T96 170Q40 135 0 135T-96 170z" fill="#241a18"/>
        <path d="M-80 180h68l-8 36h-48zM12 180h68l-12 36H20zM-14 186h28v7h-28z" fill="#07070b"/>
        <path d="M-70 186l18 0l-10 16zM22 186l18 0l-10 16z" fill="#fff" opacity="0.25"/>
        <path d="M-32 265Q0 252 32 265" fill="none" stroke="#5d3427" stroke-width="8" stroke-linecap="round"/>
        <path d="M94 215q22 6 14 34q-4 24 -20 50" fill="none" stroke="#e8e4f0" stroke-width="4"/>
        <circle cx="94" cy="215" r="9" fill="#e8e4f0"/>
    </g>`;

    return svg;
}
