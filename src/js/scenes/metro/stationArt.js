/**
 * Dessin de la station abandonnée : quai à droite, voie à gauche qui file dans
 * le tunnel, local technique et sa porte de service, puis (plus tard) la rame
 * à quai. Tout est placé en mètres et projeté par la caméra.
 *
 * Les zones cliquables portent `data-spot`.
 */

import { camera, line, polygon } from "../../core/svgScene.js";
import { TEXTES } from "../../data/textes.js";

const CEIL = -2.4;      // plafond
const PLATFORM = 1.6;   // sol du quai
const BED = 2.7;        // fond de la voie
const LEFT = -4.2;      // mur de l'autre côté de la voie
const EDGE = -0.55;     // bord du quai
const RIGHT = 3.4;      // mur du quai
const END = 13;         // mur du fond, percé par le tunnel
const NEAR = 0.6;

const BOOTH_Z = 5;      // façade du local technique
const DOOR = { x0: 1.75, x1: 2.75, top: -0.75 };

/** La caméra de la station (aussi utilisée pour viser la porte). */
export function stationCamera(width, height) {
    // En hauteur (téléphone), on recule pour voir à la fois la rame et la porte
    const tall = width < height;
    const f = tall ? width * 0.64 : Math.min(height * 0.62, width * 0.76);

    return { f, p: camera({ vx: width * (tall ? 0.52 : 0.45), vy: height * 0.44, f }) };
}

/** Centre de la porte à l'écran, en fractions du dessin. */
export function doorCenter(width, height) {
    const [x, y] = stationCamera(width, height).p((DOOR.x0 + DOOR.x1) / 2, (DOOR.top + PLATFORM) / 2, BOOTH_Z);

    return [x / width, y / height];
}

function spot(name, content) {
    return `<g class="metro-spot" data-spot="${name}" role="button" tabindex="0" aria-label="${TEXTES.station.zones[name]}">${content}</g>`;
}

function text(x, y, size, fill, content, extra = "") {
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size.toFixed(1)}" fill="${fill}" text-anchor="middle" ${extra}>${content}</text>`;
}

/* ---------- Voûte, murs, sols ---------- */

function shell(p, width, height) {
    const quad = (a, b, c, d, fill, extra) => polygon([p(...a), p(...b), p(...c), p(...d)], fill, extra);
    let svg = `<rect width="${width}" height="${height}" fill="#0b0810"/>`;

    svg += quad([LEFT, CEIL, NEAR], [RIGHT, CEIL, NEAR], [RIGHT, CEIL, END], [LEFT, CEIL, END], "url(#mCeil)");
    svg += quad([LEFT, CEIL, NEAR], [LEFT, CEIL, END], [LEFT, BED, END], [LEFT, BED, NEAR], "url(#mWallLeft)");
    svg += quad([RIGHT, CEIL, NEAR], [RIGHT, CEIL, END], [RIGHT, PLATFORM, END], [RIGHT, PLATFORM, NEAR], "url(#mWallRight)");

    // Carrelage blanc sale : joints horizontaux et verticaux, bandeau vert
    [LEFT, RIGHT].forEach(function(x) {
        const floor = x < 0 ? BED : PLATFORM;

        for (let y = CEIL + 0.4; y < floor; y += 0.4) {
            svg += line(p(x, y, NEAR), p(x, y, END), "rgba(0,0,0,0.35)", 1.5);
        }

        for (let z = 1; z < END; z += 0.8) {
            svg += line(p(x, CEIL, z), p(x, floor, z), "rgba(0,0,0,0.3)", 1.5);
        }

        svg += quad([x, -0.8, NEAR], [x, -0.8, END], [x, -0.4, END], [x, -0.4, NEAR], "#1f4a40");
    });

    // Carreaux tombés
    [[RIGHT, -1.6, 7.4], [RIGHT, 0, 9.8], [LEFT, -1.2, 5], [LEFT, 0.4, 7.4], [LEFT, -2, 9.8], [RIGHT, -2, 3.4]].forEach(function([x, y, z]) {
        svg += quad([x, y, z], [x, y, z + 0.8], [x, y + 0.4, z + 0.8], [x, y + 0.4, z], "#1a1218");
        svg += line(p(x, y + 0.4, z), p(x, y + 1.2, z + 0.5), "rgba(0,0,0,0.55)", 2);
    });

    // Poutres du plafond
    for (let z = 2.6; z < END; z += 2.6) {
        svg += quad([LEFT, CEIL, z], [RIGHT, CEIL, z], [RIGHT, CEIL + 0.28, z], [LEFT, CEIL + 0.28, z], "#14101b");
    }

    return svg;
}

/* ---------- Affiches déchirées sur le mur d'en face ---------- */

function posters(p) {
    let svg = "";

    [[4.6, "#7a3552", "#d8a85a"], [7.4, "#2f4c70", "#c9d0c4"], [10, "#5c6a3a", "#e0b9a0"]].forEach(function([z, back, ink]) {
        const at = (y, dz) => p(LEFT, y, z + dz);

        svg += polygon([at(-0.2, 0), at(-0.2, 1.7), at(1.7, 1.7), at(1.7, 0)], "#c9bfa8");
        svg += polygon([at(-0.05, 0.12), at(-0.05, 1.58), at(1.55, 1.58), at(1.55, 0.12)], back);
        svg += polygon([at(0.2, 0.35), at(0.2, 1.35), at(0.55, 1.35), at(0.55, 0.35)], ink, 'opacity="0.7"');
        svg += polygon([at(0.8, 0.5), at(1.3, 0.85), at(0.8, 1.2)], ink, 'opacity="0.5"');
        // Lambeau arraché
        svg += polygon([at(-0.05, 0.12), at(0.9, 0.12), at(0.35, 0.5), at(0.55, 0.85), at(-0.05, 1.05)], "#9d937e");
    });

    // Une seule zone pour les trois
    return spot("posters", svg);
}

/* ---------- Tunnel ---------- */

function tunnel(p, f) {
    const [lx, ly] = p(LEFT + 0.35, -0.5, END);
    const [rx] = p(EDGE - 0.15, -0.5, END);
    const [, bottom] = p(0, BED, END);
    const r = (rx - lx) / 2;
    const arch = `M${lx} ${bottom}V${ly}A${r} ${r} 0 0 1 ${rx} ${ly}V${bottom}Z`;

    const wall = polygon([p(LEFT, CEIL, END), p(RIGHT, CEIL, END), p(RIGHT, PLATFORM, END), p(EDGE, PLATFORM, END), p(EDGE, BED, END), p(LEFT, BED, END)], "#221b2b");

    return wall + spot("tunnel",
        `<path d="${arch}" fill="url(#mTunnel)" stroke="#544664" stroke-width="${f * 0.012}"/>
         <path d="M${lx + r * 0.3} ${bottom}V${ly}A${r * 0.7} ${r * 0.7} 0 0 1 ${rx - r * 0.3} ${ly}V${bottom}" fill="none" stroke="#1b1524" stroke-width="3"/>`);
}

/* ---------- Voie ---------- */

function track(p, f) {
    let svg = polygon([p(LEFT, BED, NEAR), p(EDGE, BED, NEAR), p(EDGE, BED, END), p(LEFT, BED, END)], "url(#mBed)");

    for (let z = 1.4; z < END; z += 0.55) {
        svg += polygon([p(-3.4, BED, z), p(-1.3, BED, z), p(-1.3, BED, z + 0.22), p(-3.4, BED, z + 0.22)], "#38251f");
    }

    [-3.05, -1.65].forEach(function(x) {
        svg += polygon([p(x - 0.05, BED - 0.12, NEAR), p(x + 0.05, BED - 0.12, NEAR), p(x + 0.05, BED - 0.12, END), p(x - 0.05, BED - 0.12, END)], "#8d8794");
        svg += polygon([p(x + 0.05, BED - 0.12, NEAR), p(x + 0.05, BED - 0.12, END), p(x + 0.05, BED, END), p(x + 0.05, BED, NEAR)], "#4a3c38");
    });

    // Flaque entre les rails
    const [wx, wy] = p(-2.3, BED, 3.6);

    svg += `<ellipse cx="${wx}" cy="${wy}" rx="${f * 0.14}" ry="${f * 0.022}" fill="#31405e" opacity="0.75"/>`;

    return spot("rails", svg);
}

/* ---------- Quai ---------- */

function platform(p) {
    const quad = (a, b, c, d, fill, extra) => polygon([p(...a), p(...b), p(...c), p(...d)], fill, extra);
    let svg = quad([EDGE, PLATFORM, NEAR], [EDGE, PLATFORM, END], [EDGE, BED, END], [EDGE, BED, NEAR], "#241d26");

    svg += quad([EDGE, PLATFORM, NEAR], [RIGHT, PLATFORM, NEAR], [RIGHT, PLATFORM, END], [EDGE, PLATFORM, END], "url(#mFloor)");

    for (let z = 1.2; z < END; z += 0.9) {
        svg += line(p(EDGE, PLATFORM, z), p(RIGHT, PLATFORM, z), "rgba(0,0,0,0.3)", 1.5);
    }

    for (let x = 0.3; x < RIGHT; x += 0.85) {
        svg += line(p(x, PLATFORM, NEAR), p(x, PLATFORM, END), "rgba(0,0,0,0.25)", 1.5);
    }

    // Nez de quai et bande podotactile jaune usée
    svg += quad([EDGE, PLATFORM, NEAR], [EDGE + 0.14, PLATFORM, NEAR], [EDGE + 0.14, PLATFORM, END], [EDGE, PLATFORM, END], "#b9b0a2");

    for (let z = 1.2; z < END; z += 0.5) {
        if (Math.round(z * 2) % 7) {   // quelques dalles manquent
            svg += quad([EDGE + 0.22, PLATFORM, z], [EDGE + 0.5, PLATFORM, z], [EDGE + 0.5, PLATFORM, z + 0.4], [EDGE + 0.22, PLATFORM, z + 0.4], "#a6842f");
        }
    }

    // Papiers et gravats
    [[0.4, 2.6], [2.9, 3.2], [1.1, 7], [0.2, 9], [3, 6]].forEach(function([x, z], i) {
        svg += quad([x, PLATFORM, z], [x + 0.3, PLATFORM, z + 0.05], [x + 0.22, PLATFORM, z + 0.3], [x - 0.04, PLATFORM, z + 0.22], i % 2 ? "#6c6270" : "#b8ad93");
    });

    return svg;
}

/* ---------- Local technique et porte de service ---------- */

function booth(p, f, open) {
    const z = BOOTH_Z;
    const quad = (list, fill, extra) => polygon(list.map(([x, y, dz = 0]) => p(x, y, z + dz)), fill, extra);
    const x0 = 1.45;
    let svg = quad([[x0, CEIL], [x0, CEIL, 2.2], [x0, PLATFORM, 2.2], [x0, PLATFORM]], "#2c2333");

    svg += quad([[x0, CEIL], [RIGHT, CEIL], [RIGHT, PLATFORM], [x0, PLATFORM]], "#463a4e");

    for (let y = CEIL + 0.35; y < PLATFORM; y += 0.35) {
        svg += line(p(x0, y, z), p(RIGHT, y, z), "rgba(0,0,0,0.22)", 1.5);
    }

    // Encadrement et intérieur sombre (vu quand la porte s'ouvre)
    const frame = 0.08;

    svg += quad([[DOOR.x0 - frame, DOOR.top - frame], [DOOR.x1 + frame, DOOR.top - frame], [DOOR.x1 + frame, PLATFORM], [DOOR.x0 - frame, PLATFORM]], "#1a141f");
    svg += quad([[DOOR.x0, DOOR.top], [DOOR.x1, DOOR.top], [DOOR.x1, PLATFORM], [DOOR.x0, PLATFORM]], "url(#mInside)");

    // Le battant pivote sur ses gonds, à droite, en s'enfonçant dans le local
    const angle = open * 1.35;
    const w = DOOR.x1 - DOOR.x0;
    const fx = DOOR.x1 - w * Math.cos(angle);
    const fz = w * Math.sin(angle);
    // Point du battant : u de 0 (bord libre) à 1 (gonds)
    const on = (u, y) => p(fx + (DOOR.x1 - fx) * u, y, z + fz * (1 - u));
    const panel = (u0, u1, y0, y1, fill, extra) => polygon([on(u0, y0), on(u1, y0), on(u1, y1), on(u0, y1)], fill, extra);

    let door = panel(0, 1, DOOR.top, PLATFORM, "#5d6b66", 'stroke="#2b3230" stroke-width="3"');

    door += panel(0.1, 0.9, DOOR.top + 0.12, 0.25, "none", 'stroke="rgba(0,0,0,0.3)" stroke-width="2"');
    door += panel(0.1, 0.9, 0.55, PLATFORM - 0.14, "none", 'stroke="rgba(0,0,0,0.3)" stroke-width="2"');
    // Plaque, poignée, traces de rouille
    door += panel(0.08, 0.92, -0.42, 0.06, "#d8d0bb", 'stroke="#8a2f2f" stroke-width="3"');
    door += panel(0.12, 0.24, 0.42, 0.52, "#c9b06a");
    door += panel(0.6, 0.68, 1.1, PLATFORM, "#7a4a30", 'opacity="0.6"');
    door += panel(0.02, 0.07, 0.6, 1.2, "#7a4a30", 'opacity="0.6"');

    if (open === 0) {
        const [cx, top] = p((DOOR.x0 + DOOR.x1) / 2, -0.42, z);
        const size = f * 0.125 / z;

        door += TEXTES.station.porte.plaque.map(function(row, i) {
            return text(cx, top + size * (1.15 + i * 1.1), size, "#7d2323", row, 'font-weight="700" font-family="var(--font-os)"');
        }).join("");
    }

    svg += spot("door", door);

    // Veilleuse verte au-dessus de la porte
    const [lx, ly] = p((DOOR.x0 + DOOR.x1) / 2, DOOR.top - 0.3, z);
    const r = f * 0.09 / z;

    svg += `<circle cx="${lx}" cy="${ly}" r="${r * 3}" fill="url(#mGreen)"/><rect x="${lx - r}" y="${ly - r / 2.5}" width="${r * 2}" height="${r * 0.8}" rx="${r / 5}" fill="#8ef0b4"/>`;

    return svg;
}

/* ---------- Banc délabré : des sièges en plastique bleu sur une poutre ---------- */

/** Polygone aux coins arrondis, pour les coques en plastique. */
function molded(list, fill, extra = "") {
    const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const at = ([x, y]) => x.toFixed(1) + " " + y.toFixed(1);
    const path = list.map(function(corner, i) {
        const before = lerp(corner, list[(i + list.length - 1) % list.length], 0.22);
        const after = lerp(corner, list[(i + 1) % list.length], 0.22);

        return `${i ? "L" : "M"}${at(before)}Q${at(corner)} ${at(after)}`;
    }).join("");

    return `<path d="${path}Z" fill="${fill}" stroke="#0d2a55" stroke-width="2" ${extra}/>`;
}

function bench(p, f, tall) {
    // Adossé à un mur, assises tournées vers la voie. En largeur : le mur de
    // droite. En hauteur (téléphone), ce mur est hors champ : le côté du local.
    const wall = tall ? 1.45 : RIGHT;
    const near = tall ? 4.9 : 3.3;
    const size = 0.62;                  // largeur d'un siège, le long du mur
    const gap = 0.08;
    const q = (list) => list.map(([x, y, z]) => p(wall - x, y, z));   // x = distance au mur
    const seatZ = (i) => near + i * (size + gap);
    const beam = (x0, x1, y0, y1, fill) => polygon(q([[x0, y0, near], [x0, y0, seatZ(3)], [x1, y1, seatZ(3)], [x1, y1, near]]), fill);
    const crack = (list) => `<path d="M${q(list).map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join("L")}" fill="none" stroke="#081a38" stroke-width="2.5"/>`;

    // Poutre métallique et ses deux pieds
    let svg = beam(0.3, 0.3, 1.2, 1.32, "#57525f");

    [seatZ(0) + 0.25, seatZ(3) - 0.3].forEach(function(z) {
        svg += polygon(q([[0.3, 1.3, z], [0.3, 1.3, z + 0.1], [0.3, PLATFORM, z + 0.1], [0.3, PLATFORM, z]]), "#39343f");
    });

    // Le siège du fond : arraché, il ne reste que l'attache tordue
    const gone = seatZ(2);

    svg += polygon(q([[0.34, 1.2, gone + 0.2], [0.2, 0.82, gone + 0.28], [0.2, 0.82, gone + 0.36], [0.34, 1.2, gone + 0.32]]), "#77707f");

    // Celui du milieu : dossier cassé en dents de scie et fendu
    const mid = seatZ(1);

    svg += molded(q([[0.08, 1.1, mid], [0.08, 0.72, mid], [0.08, 0.86, mid + 0.18], [0.08, 0.62, mid + 0.3], [0.08, 0.92, mid + 0.45], [0.08, 0.8, mid + size], [0.08, 1.1, mid + size]]), "#1c5aa8");
    svg += molded(q([[0.1, 1.14, mid], [0.62, 1.16, mid], [0.62, 1.16, mid + size], [0.1, 1.14, mid + size]]), "#2f7fd6");
    svg += crack([[0.12, 1.14, mid + 0.4], [0.3, 1.15, mid + 0.25], [0.42, 1.15, mid + 0.36], [0.62, 1.16, mid + 0.22]]);

    // Le plus proche : entier, mais de travers et fendu
    const first = seatZ(0);

    svg += molded(q([[0.02, 0.48, first], [0.06, 0.56, first + size], [0.12, 1.14, first + size], [0.1, 1.08, first]]), "#2169bd");
    svg += molded(q([[0.1, 1.08, first], [0.64, 1.2, first], [0.62, 1.16, first + size], [0.12, 1.14, first + size]]), "#3a8ee6");
    svg += crack([[0.03, 0.5, first + 0.2], [0.07, 0.72, first + 0.32], [0.06, 0.82, first + 0.22], [0.1, 0.98, first + 0.34]]);
    // Reflet du plastique
    svg += polygon(q([[0.05, 0.6, first + 0.46], [0.06, 0.62, first + 0.54], [0.09, 0.98, first + 0.54], [0.08, 0.96, first + 0.46]]), "#ffffff", 'opacity="0.18"');

    // La coque arrachée traîne par terre, avec un éclat
    const floor = PLATFORM - 0.01;

    svg += molded(q([[0.75, floor, gone - 0.1], [1.2, floor - 0.04, gone + 0.15], [1.02, floor, gone + 0.6], [0.68, floor - 0.16, gone + 0.35]]), "#2a74c8");
    svg += polygon(q([[1.0, floor, mid - 0.05], [1.14, floor, mid + 0.02], [0.96, floor, mid + 0.16]]), "#3a8ee6");

    return spot("bench", svg);
}

/* ---------- Panneau du prochain métro ---------- */

function board(p, f, arrived, moving) {
    const z = 5.2;
    const [x0, y0] = p(-1.75, -1.75, z);
    const [x1, y1] = p(1.05, -0.8, z);
    const w = x1 - x0;
    const hgt = y1 - y0;
    const mid = (x0 + x1) / 2;
    const led = arrived ? "#7dffa8" : "#ffae3d";
    const [title, status] = !arrived ? TEXTES.station.ecran : moving ? TEXTES.station.ecranApproche : TEXTES.station.ecranArrivee;

    return line([x0 + w * 0.2, p(0, CEIL, z)[1]], [x0 + w * 0.2, y0], "#0d0a12", 4) +
        line([x1 - w * 0.2, p(0, CEIL, z)[1]], [x1 - w * 0.2, y0], "#0d0a12", 4) +
        spot("board",
            `<rect x="${x0}" y="${y0}" width="${w}" height="${hgt}" rx="6" fill="#0a0a0d" stroke="#4b4452" stroke-width="4"/>` +
            text(mid, y0 + hgt * 0.38, w * 0.078, "#b9b3c4", title, 'font-family="var(--font-code)"') +
            text(mid, y0 + hgt * 0.78, w * 0.085, led, status, `font-weight="700" font-family="var(--font-code)" class="metro-led" ${status.length > 10 ? `textLength="${w * 0.88}" lengthAdjust="spacingAndGlyphs"` : ""}`));
}

/* ---------- La rame à quai ---------- */

const TRAIN_STOP = 4.6;   // profondeur de l'avant une fois arrêtée

// `approach` : distance qu'il reste à parcourir, de 1 (dans le tunnel) à 0 (arrêtée)
function train(p, f, approach) {
    const front = TRAIN_STOP + (END - TRAIN_STOP) * approach;
    const back = END;
    const side = EDGE - 0.12;
    const far = -3.6;
    const top = -0.95;
    const base = BED - 0.35;
    const flank = (z0, z1, y0, y1, fill, extra) => polygon([p(side, y0, z0), p(side, y0, z1), p(side, y1, z1), p(side, y1, z0)], fill, extra);
    const face = (x0, x1, y0, y1, fill, extra) => polygon([p(x0, y0, front), p(x1, y0, front), p(x1, y1, front), p(x0, y1, front)], fill, extra);

    // Le toit du côté part sous l'arrondi de la face avant, pas de son sommet
    const roof = top + 0.32;

    let svg = flank(front, back, roof, base, "url(#mTrain)");

    svg += flank(front, back, roof, roof + 0.12, "#d9d5e2");
    svg += flank(front, back, 0.75, 1.15, "#1f8a7a");

    // Portes et fenêtres éclairées
    for (let z = front + 0.25; z < back - 1; z += 2.1) {
        svg += flank(z, z + 0.85, -0.5, 1.95, "#8f8a9c", 'stroke="#3c3746" stroke-width="2"');
        svg += flank(z + 0.07, z + 0.4, -0.35, 0.65, "url(#mLit)");
        svg += flank(z + 0.45, z + 0.78, -0.35, 0.65, "url(#mLit)");
        svg += flank(z + 1.05, z + 1.9, -0.35, 0.65, "url(#mLit)", 'stroke="#56505f" stroke-width="3"');
    }

    // La face avant
    const [ax] = p(far, top, front);
    const [bx, ty] = p(side, top, front);
    const [, by] = p(side, base, front);
    const round = (bx - ax) * 0.14;

    svg += `<path d="M${ax} ${by}V${ty + round}Q${ax} ${ty} ${ax + round} ${ty}H${bx - round}Q${bx} ${ty} ${bx} ${ty + round}V${by}Z" fill="#c9c4d4" stroke="#4a4456" stroke-width="3"/>`;
    svg += face(-3.35, -0.92, -0.45, 0.75, "#171a2a", 'stroke="#4a4456" stroke-width="4"');
    svg += line(p(-2.14, -0.45, front), p(-2.14, 0.75, front), "#4a4456", 4);
    svg += face(far + 0.02, side, 0.95, 1.4, "#1f8a7a");

    const [dx, dy] = p(-2.14, -0.68, front);
    const size = f * 0.2 / front;

    svg += face(-2.9, -1.4, -0.86, -0.52, "#0a0a0d") + text(dx, dy + size * 0.3, size, "#ffae3d", TEXTES.station.destination, 'font-weight="700" font-family="var(--font-code)"');

    [-3.15, -1.1].forEach(function(x) {
        const [hx, hy] = p(x, 1.7, front);

        svg += `<circle cx="${hx}" cy="${hy}" r="${f * 0.55 / front}" fill="url(#mLamp)"/><circle cx="${hx}" cy="${hy}" r="${f * 0.11 / front}" fill="#fff6cf"/>`;
    });

    svg += face(-3.4, -0.9, base, BED - 0.12, "#1b1721");

    // Elle sort de l'ombre au début de son arrivée
    return `<g opacity="${Math.min(1, (1 - approach) * 5).toFixed(2)}">${spot("train", svg)}</g>`;
}

const DEFS = `<defs>
    <linearGradient id="mCeil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1727"/><stop offset="1" stop-color="#2b2338"/></linearGradient>
    <linearGradient id="mWallLeft" x1="0" x2="1"><stop offset="0" stop-color="#8d8a92"/><stop offset="1" stop-color="#3a3544"/></linearGradient>
    <linearGradient id="mWallRight" x1="1" x2="0"><stop offset="0" stop-color="#97919a"/><stop offset="1" stop-color="#3e3848"/></linearGradient>
    <linearGradient id="mFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3340"/><stop offset="1" stop-color="#635a66"/></linearGradient>
    <linearGradient id="mBed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08060a"/><stop offset="1" stop-color="#27201f"/></linearGradient>
    <linearGradient id="mTrain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4d0dd"/><stop offset="1" stop-color="#756f84"/></linearGradient>
    <linearGradient id="mLit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2bd"/><stop offset="1" stop-color="#d9a75c"/></linearGradient>
    <linearGradient id="mInside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050308"/><stop offset="1" stop-color="#1c3a2c"/></linearGradient>
    <radialGradient id="mTunnel" cy="0.7"><stop offset="0.4" stop-color="#000"/><stop offset="1" stop-color="#14101c"/></radialGradient>
    <radialGradient id="mGreen"><stop offset="0" stop-color="#6fe7a0" stop-opacity="0.45"/><stop offset="1" stop-color="#6fe7a0" stop-opacity="0"/></radialGradient>
    <radialGradient id="mLamp"><stop offset="0" stop-color="#fff1b8" stop-opacity="0.7"/><stop offset="1" stop-color="#fff1b8" stop-opacity="0"/></radialGradient>
    <radialGradient id="mTube"><stop offset="0" stop-color="#d7e6ff" stop-opacity="0.32"/><stop offset="1" stop-color="#d7e6ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="mDark" cx="0.5" cy="0.45" r="0.72"><stop offset="0.55" stop-color="#05030a" stop-opacity="0"/><stop offset="1" stop-color="#05030a" stop-opacity="0.75"/></radialGradient>
</defs>`;

/* ---------- Néons (un seul clignote) et toiles d'araignée ---------- */

function lights(p, f) {
    let svg = "";

    [[0.6, 3.4, "metro-flicker"], [0.6, 8, ""], [-2.4, 10.5, ""]].forEach(function([x, z, flicker]) {
        const [cx, cy] = p(x, CEIL + 0.3, z);
        const w = f * 1.1 / z;

        svg += `<g class="${flicker}" pointer-events="none"><ellipse cx="${cx}" cy="${cy}" rx="${w * 1.6}" ry="${w}" fill="url(#mTube)"/>
            <rect x="${cx - w / 2}" y="${cy - w * 0.03}" width="${w}" height="${w * 0.06}" rx="${w * 0.03}" fill="#e8f0ff"/></g>`;
    });

    return svg;
}

function webs(width) {
    const web = (x, dir) => {
        const at = (dx, dy) => `${x + dx * dir} ${dy}`;

        return `<path d="M${at(0, 0)}L${at(150, 0)}M${at(0, 0)}L${at(0, 150)}M${at(0, 0)}L${at(115, 115)}M${at(60, 0)}Q${at(36, 36)} ${at(0, 60)}M${at(115, 0)}Q${at(70, 70)} ${at(0, 115)}" fill="none" stroke="#cfc8dc" stroke-width="1.5" opacity="0.3"/>`;
    };

    return web(0, 1) + web(width, -1);
}

/**
 * @param {number} width
 * @param {number} height
 * @param {object} state
 * @param {boolean} state.arrived Une rame est là (à quai ou en train d'arriver).
 * @param {number} state.approach Distance qu'il lui reste à parcourir, de 1 à 0.
 * @param {number} state.open Ouverture de la porte de service, de 0 à 1.
 */
export function drawStation(width, height, { arrived, open, approach }) {
    const { p, f } = stationCamera(width, height);

    return DEFS +
        shell(p, width, height) +
        posters(p) +
        tunnel(p, f) +
        track(p, f) +
        (arrived ? train(p, f, approach) : "") +
        platform(p) +
        booth(p, f, open) +
        bench(p, f, width < height) +
        lights(p, f) +
        board(p, f, arrived, approach > 0) +
        `<g pointer-events="none">${webs(width)}<rect width="${width}" height="${height}" fill="url(#mDark)"/></g>`;
}
