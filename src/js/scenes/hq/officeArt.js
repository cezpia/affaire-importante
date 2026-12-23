/**
 * Le bureau de la direction. Le fauteuil, de dos puis de face avec Lilith, est
 * dessiné en volume ; office.js le fait pivoter avec `setChairAngle`.
 */

import { byId } from "../../core/dom.js";
import { TEXTES } from "../../data/textes.js";

const LILITH = "assets/images/chat2.webp";
const LILITH_RATIO = 431 / 1000;

function rect(x, y, w, h, fill, extra = "") {
    return `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" fill="${fill}" ${extra}/>`;
}

/**
 * La fumée : un triangle parti du bout du cigare, entre deux courbes en phase,
 * dont l'ondulation monte. Le dégradé s'efface en s'éloignant.
 */
function smoke(x, y) {
    const HEIGHT = 135;
    const STEPS = 24;       // points par courbe
    const FRAMES = 16;      // images d'une oscillation

    // side : -1 courbe de gauche, +1 courbe de droite ; t : 0 au cigare, 1 en haut
    const point = function(side, t, phase) {
        // La même onde pour les deux courbes ; `phase` la fait monter
        const wave = Math.sin(2 * Math.PI * (t * 1.6 - phase));
        const px = x + 8 * t + side * (1.5 + 27 * t) + 13 * t * wave;

        return `${px.toFixed(1)} ${(y - HEIGHT * t).toFixed(1)}`;
    };

    const shape = function(phase) {
        const ts = [...Array(STEPS + 1).keys()].map((i) => i / STEPS);
        const left = ts.map((t) => point(-1, t, phase));
        const right = ts.map((t) => point(1, t, phase)).reverse();

        return `M${[...left, ...right].join("L")}Z`;
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames = [...Array(FRAMES + 1).keys()].map((i) => shape(i / FRAMES));

    return `<linearGradient id="oSmoke" gradientUnits="userSpaceOnUse" x1="0" y1="${y}" x2="0" y2="${y - HEIGHT}">
        <stop offset="0" stop-color="#f1edf8" stop-opacity="0.19"/>
        <stop offset="0.45" stop-color="#e6e0f0" stop-opacity="0.09"/>
        <stop offset="1" stop-color="#e6e0f0" stop-opacity="0"/>
    </linearGradient>
    <path class="office-smoke" fill="url(#oSmoke)" d="${frames[0]}">
        ${still ? "" : `<animate attributeName="d" dur="2.6s" repeatCount="indefinite" values="${frames.join(";")}"/>`}
    </path>`;
}

/** Le cigare de la patronne : glissé dans sa gueule, et sa fumée. */
function cigar() {
    const w = 500 * LILITH_RATIO;

    // Fuselé, ventru au milieu. La babine est redessinée par-dessus son départ :
    // il entre ainsi dans la gueule au lieu d'être posé devant
    return `<g transform="translate(21 479) rotate(17)">
        <path d="M0 -4C20 -11 52 -12 76 -7Q83 0 76 7C52 12 20 11 0 4z" fill="#3d1f0e"/>
        <path d="M8 -6Q40 -10 70 -6" fill="none" stroke="#6b3f22" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
        <path d="M24 -9.6Q30 -10 34 -10V10Q30 10 24 9.6z" fill="#701222"/>
        <path d="M27.5 -9.8h3.5v19.6h-3.5z" fill="#b0904c"/>
        <path d="M71 -8Q81 -8 80 0Q81 8 71 8Q74 0 71 -8z" fill="#6f6863"/>
        <ellipse cx="79.5" rx="2" ry="3.5" fill="#c4561f"/>
        <circle cx="79.5" r="5" fill="#c4561f" opacity="0.2"/>
    </g>
    <clipPath id="oLip"><path d="M4 462H46V478Q36 485 27 481Q16 486 4 479z"/></clipPath>
    <image href="${LILITH}" x="${-w / 2}" y="305" width="${w}" height="500" clip-path="url(#oLip)"/>
    ${smoke(98, 502)}`;
}

function skyline(x, w) {
    let svg = rect(x, 80, w, 500, "url(#oSky)") + `<circle cx="${x + w * 0.8}" cy="165" r="38" fill="#fbe9c0"/>`;
    const heights = [210, 300, 170, 260, 340, 190, 280, 230];

    heights.forEach(function(h, i) {
        const bx = x + i * w / heights.length;

        svg += rect(bx, 580 - h, w / heights.length - 4, h, "#151027");

        for (let wy = 600 - h; wy < 560; wy += 38) {
            svg += rect(bx + 10 + (wy % 3) * 6, wy, 10, 14, "#ffd66b", `opacity="${(i + wy) % 4 ? 0.75 : 0.15}"`);
        }
    });

    return svg + `<path d="M${x + w / 2} 80V580M${x} 300H${x + w}" stroke="#3a1a12" stroke-width="12"/>` +
        rect(x, 80, w, 500, "none", 'stroke="#c99a4a" stroke-width="16"');
}

function curtain(x, side) {
    const dir = side === "left" ? 1 : -1;
    let svg = `<path d="M${x} 55h${dir * 100}q${-dir * 10} 240 ${-dir * 55} 330q${dir * 45} 120 ${dir * 40} 260h${-dir * 85}z" fill="#8d1b30"/>`;

    for (let i = 20; i < 90; i += 28) {
        svg += `<path d="M${x + dir * i} 60q${-dir * 8} 220 ${-dir * 26} 320" fill="none" stroke="#5d0f20" stroke-width="7"/>`;
    }

    return svg + rect(x + (dir > 0 ? 0 : -62), 372, 62, 22, "#e2b93b", 'rx="8"');
}

function portrait(x, label) {
    return rect(x, 190, 150, 200, "#2a1710", 'stroke="#d9ac53" stroke-width="14"') +
        `<path d="M${x + 35} 350q0-55 40-58q40 3 40 58zM${x + 45} 270l5-45l22 20h6l22-20l5 45q-30 32-60 0z" fill="#d8c9a8"/>` +
        rect(x + 25, 408, 100, 22, "#d9ac53", 'rx="4"') +
        `<text x="${x + 75}" y="424" text-anchor="middle" font-family="var(--font-code)" font-size="14" font-weight="700" fill="#2a1a05">${label}</text>`;
}

/*
 * Le fauteuil est dessiné centré sur x = 0 puis « mis en volume » par
 * placeChair : chaque pièce est une pile de tranches réparties dans sa
 * profondeur (z), qu'on décale selon l'angle. x projeté = x·cos + z·sin.
 */
const SHELL = "M-185 760V330Q-185 190 0 185Q185 190 185 330V760Z";
const BACK_Z = 55;        // face arrière du dossier
const FRONT_Z = -45;      // face avant du dossier
const ARM_X = 172;
const ARM_Z = -160;       // bout des accoudoirs, en avant du dossier

let chairAngle = 0;       // 0 = de dos, 180 = de face (degrés)

/* Les clous de la tranche, à des places fixes sur le contour du dossier. Ce
   sont de vrais points : un tracé en pointillés glisserait pendant la rotation. */
const SIDE_NAILS = (function() {
    const points = [];

    for (let y = 345; y <= 735; y += 26) {
        points.push([-185, y], [185, y]);
    }

    // Le haut arrondi : la courbe de SHELL, et son symétrique
    for (let t = 0; t < 1; t += 0.125) {
        const x = -185 * (1 - t) * (1 - t) - 370 * t * (1 - t);
        const y = 330 * (1 - t) * (1 - t) + 380 * t * (1 - t) + 185 * t * t;

        points.push([x, y], [-x, y]);
    }

    return points.concat([[0, 185]]);
})();

/** Capitonnage : boutons reliés par des plis en losanges. */
function tufting(top, spread, rows) {
    let folds = "";
    let buttons = "";

    for (let row = 0; row < rows; row++) {
        const columns = row % 2 ? [-1.5, -0.5, 0.5, 1.5] : [-2, -1, 0, 1, 2];

        columns.forEach(function(column) {
            const x = column * spread;
            const y = top + row * 72;

            if (row < rows - 1) {
                [-1, 1].forEach(function(side) {
                    if (Math.abs(x + side * spread / 2) <= spread * 1.5) {
                        folds += `M${x} ${y}q${side * spread / 2 - side * 6} 30 ${side * spread / 2} 72`;
                    }
                });
            }

            buttons += `<circle cx="${x}" cy="${y}" r="10" fill="#2c0a0c"/><circle cx="${x - 1}" cy="${y - 2}" r="6" fill="#8d2b2b"/>`;
        });
    }

    return `<path d="${folds}" fill="none" stroke="#2c0a0c" stroke-width="5" opacity="0.55"/>` +
        `<path d="${folds}" transform="translate(3 0)" fill="none" stroke="#b5453f" stroke-width="2" opacity="0.35"/>${buttons}`;
}

/** Clous dorés le long d'un tracé. */
function nails(path) {
    return `<path d="${path}" fill="none" stroke="#6b4a14" stroke-width="11" stroke-dasharray="0.1 22" stroke-linecap="round"/>` +
        `<path d="${path}" fill="none" stroke="#f3d58a" stroke-width="7" stroke-dasharray="0.1 22" stroke-linecap="round"/>`;
}

/** Couronnement en bois doré au sommet du dossier. */
function crest() {
    return `<path d="M-78 196q10-34 40-26q10-34 38-34t38 34q30-8 40 26q-38-16-78-16t-78 16z" fill="url(#oGilt)" stroke="#4a2f0a" stroke-width="4"/>
        <circle cy="158" r="13" fill="#8d1b30" stroke="#f3d58a" stroke-width="4"/>`;
}

function chairBack() {
    return `<path d="${SHELL}" fill="url(#oLeather)" stroke="#1d0b0b" stroke-width="9"/>
        <path d="M-150 735V345Q-150 230 0 222Q150 230 150 345V735" fill="none" stroke="#2c0a0c" stroke-width="6"/>` +
        tufting(300, 62, 6) +
        nails("M-167 745V335Q-167 210 0 203Q167 210 167 335V745") + crest();
}

function chairFront() {
    const h = 500;
    const w = h * LILITH_RATIO;

    return `<path d="${SHELL}" fill="url(#oLeather)" stroke="#1d0b0b" stroke-width="9"/>
        <path d="M-134 720V350Q-134 248 0 242Q134 248 134 350V720Z" fill="url(#oSeat)" stroke="url(#oGilt)" stroke-width="9"/>` +
        tufting(296, 58, 5) +
        nails("M-162 745V338Q-162 214 0 208Q162 214 162 338V745") + crest() +
        `<image class="office-lilith" href="${LILITH}" x="${-w / 2}" y="305" width="${w}" height="${h}"/>` + cigar();
}

/** Les tranches d'une pièce : d'abord les contours, puis le cuir par-dessus. */
function slices(from, to, count, shape) {
    const depths = [...Array(count).keys()].map((i) => (from + (to - from) * i / (count - 1)).toFixed(1));

    return depths.map((z) => shape(z, 'fill="#1d0b0b" stroke="#1d0b0b" stroke-width="10"')).join("") +
        depths.map((z) => shape(z, 'fill="url(#oSide)"')).join("");
}

function chair(mid) {
    const arm = (side) => `<g data-arm="${side}">` +
        slices(FRONT_Z, ARM_Z, 24, (z, paint) => `<rect class="arm-slice" data-z="${z}" y="562" height="200" rx="34" ${paint}/>`) +
        // Coussin sur le dessus
        [...Array(24).keys()].map((i) => `<rect class="arm-slice" data-z="${FRONT_Z + (ARM_Z - FRONT_Z) * i / 23}" y="550" height="42" rx="21" fill="url(#oLeather)"/>`).join("") +
        `
        <g class="arm-cap">
            <ellipse cy="606" rx="31" ry="34" fill="url(#oLeather)" stroke="#1d0b0b" stroke-width="5"/>
            <circle cy="606" r="13" fill="url(#oGilt)" stroke="#4a2f0a" stroke-width="3"/>
            <path d="M-20 652V740M20 652V740" stroke="#d9ac53" stroke-width="6" stroke-dasharray="0.1 20" stroke-linecap="round"/>
        </g></g>`;

    return `<g class="office-chair" data-mid="${mid}">
        <g data-back>` +
            slices(FRONT_Z, BACK_Z, 18, (z, paint) => `<path class="shell-slice" data-z="${z}" d="${SHELL}" ${paint}/>`) +
            // Clous au milieu de la tranche, visibles de côté
            SIDE_NAILS.map(([x, y]) => `<circle class="side-nail" data-x="${x}" cy="${y.toFixed(1)}" r="4" fill="#e8c372"/>`).join("") + `
            <g class="chair-face chair-face--back">${chairBack()}</g>
            <g class="chair-face chair-face--front">${chairFront()}</g>
        </g>
        ${arm(-1)}${arm(1)}
    </g>`;
}

/** Met le fauteuil dans la position de l'angle courant. */
function placeChair(svg) {
    const root = svg.querySelector(".office-chair");

    if (!root) {
        return;
    }

    const mid = Number(root.dataset.mid);
    const radians = chairAngle * Math.PI / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const flat = Math.abs(cos);
    const at = (z, scale) => `translate(${(mid + z * sin).toFixed(1)} 0) scale(${scale.toFixed(3)} 1)`;

    // Dossier : une épaisseur minimale pour rester plein vu de côté
    root.querySelectorAll(".shell-slice").forEach((slice) => slice.setAttribute("transform", at(slice.dataset.z, Math.max(flat, 0.08))));

    root.querySelectorAll(".side-nail").forEach(function(nail) {
        nail.setAttribute("cx", (mid + nail.dataset.x * Math.max(flat, 0.08) + 5 * sin).toFixed(1));
    });

    const back = root.querySelector(".chair-face--back");
    const front = root.querySelector(".chair-face--front");

    back.style.display = cos > 0.001 ? "" : "none";
    front.style.display = cos < -0.001 ? "" : "none";
    back.setAttribute("transform", at(BACK_Z, flat));
    front.setAttribute("transform", at(FRONT_Z, flat));

    // Accoudoirs
    const width = Math.max(74 * flat, 24);

    root.querySelectorAll("[data-arm]").forEach(function(arm) {
        const x = mid + Number(arm.dataset.arm) * ARM_X * cos;

        arm.querySelectorAll(".arm-slice").forEach(function(slice) {
            slice.setAttribute("x", (x + slice.dataset.z * sin - width / 2).toFixed(1));
            slice.setAttribute("width", width.toFixed(1));
        });

        const cap = arm.querySelector(".arm-cap");

        cap.style.display = cos < -0.05 ? "" : "none";
        cap.setAttribute("transform", `translate(${(x + ARM_Z * sin).toFixed(1)} 0) scale(${flat.toFixed(3)} 1)`);
    });

    // Du plus loin au plus près
    const depth = (element) => element.dataset.arm ? -100 * cos - element.dataset.arm * ARM_X * sin : 0;
    const parts = [...root.children];
    const sorted = [...parts].sort((a, b) => depth(a) - depth(b));

    if (sorted.some((part, i) => part !== parts[i])) {
        sorted.forEach((part) => root.appendChild(part));
    }
}

/** @param {number} angle 0 = de dos, 180 = Lilith face à nous. */
export function setChairAngle(svg, angle) {
    chairAngle = angle;
    placeChair(svg);
}

function desk(width, mid) {
    const w = Math.min(width * 0.96, 860);
    const x = mid - w / 2;
    let svg = rect(x, 680, w, 44, "#7a4327", 'rx="10" stroke="#2a1208" stroke-width="6"') +
        rect(x + 30, 724, w - 60, 210, "url(#oWood)", 'stroke="#2a1208" stroke-width="6"');

    [0.05, 0.37, 0.69].forEach(function(k) {
        svg += rect(x + 30 + (w - 60) * k, 750, (w - 60) * 0.26, 160, "none", 'rx="6" stroke="#3b1c0e" stroke-width="7"');
    });

    // Plaque, lampe, dossiers et le fameux bouton rouge
    svg += rect(mid - 120, 790, 240, 56, "#d9ac53", 'rx="6" stroke="#6b4a14" stroke-width="4"') +
        `<text x="${mid}" y="826" text-anchor="middle" font-family="var(--font-title)" font-weight="700" font-size="30" fill="#2a1a05">${TEXTES.qg.bureau.plaque}</text>` +
        `<ellipse cx="${x + 100}" cy="665" rx="90" ry="70" fill="url(#oGlow)"/>` +
        `<path d="M${x + 100} 680v-60" stroke="#c99a4a" stroke-width="9"/><path d="M${x + 55} 625q45-62 90 0z" fill="#1f6b52"/>` +
        rect(x + w - 190, 662, 90, 18, "#e9dfc4") + rect(x + w - 180, 646, 90, 18, "#c9b98f") +
        `<ellipse cx="${x + w - 62}" cy="678" rx="34" ry="12" fill="#444"/><path d="M${x + w - 84} 676q22-40 44 0z" fill="#e8313f"/>`;

    return svg;
}

/** Lustre suspendu et ses bougies. */
function chandelier(mid) {
    let svg = `<path d="M${mid} 0V32" stroke="#c99a4a" stroke-width="7"/>
        <ellipse cx="${mid}" cy="60" rx="230" ry="80" fill="url(#oGlow)" opacity="0.8"/>
        <path d="M${mid - 110} 38q50 42 110 4q60 38 110-4" fill="none" stroke="#d9ac53" stroke-width="8"/>`;

    [-110, -55, 0, 55, 110].forEach(function(dx) {
        const y = dx % 110 ? 50 : 36;

        svg += rect(mid + dx - 5, y - 16, 10, 18, "#f4ecd8") +
            `<path d="M${mid + dx} ${y - 34}q10 14 0 18q-10-4 0-18z" fill="#ffd66b"/>` +
            `<path d="M${mid + dx} ${y + 6}l7 14l-7 14l-7-14z" fill="#bfe4ff" opacity="0.8"/>`;
    });

    return svg;
}

/** Bibliothèque de dossiers « très confidentiels ». */
function bookcase(x, w) {
    const colors = ["#8d1b30", "#1f6b52", "#2f4c70", "#b98a2e", "#5a3470"];
    let svg = rect(x, 455, w, 330, "#3f1d10", 'stroke="#2a1208" stroke-width="8"');

    [545, 650, 755].forEach(function(shelf, row) {
        for (let bx = x + 14, i = row; bx < x + w - 30; bx += 24, i++) {
            const h = 58 + (i * 17) % 24;

            svg += rect(bx, shelf - h, 19, h, colors[i % colors.length]) + rect(bx + 4, shelf - h + 12, 11, 6, "#e9dfc4");
        }

        svg += rect(x + 6, shelf, w - 12, 12, "#6b3620");
    });

    return svg;
}

function globe(x) {
    return `<path d="M${x - 45} 900h90M${x} 900v-50" stroke="#c99a4a" stroke-width="10"/>
        <circle cx="${x}" cy="780" r="66" fill="#2f5f8f"/>
        <path d="M${x - 45} 750q30-30 55 0q-5 30-25 22q-10 30-30 5zM${x + 20} 795q35-5 30 25q-20 25-35 0z" fill="#7aa35a"/>
        <path d="M${x + 20} 705A78 78 0 0 1 ${x + 20} 855" fill="none" stroke="#d9ac53" stroke-width="7"/>`;
}

function plant(x) {
    let svg = "";

    [-55, -30, 0, 28, 58].forEach(function(dx, i) {
        svg += `<path d="M${x} 850Q${x + dx * 0.3} 720 ${x + dx} ${640 + (i % 2) * 45}Q${x + dx * 0.9} 750 ${x + 8} 850z" fill="${i % 2 ? "#2f6b45" : "#3f8a57"}"/>`;
    });

    return svg + `<path d="M${x - 45} 845h90l-14 80h-62z" fill="#b5562e" stroke="#6b2d14" stroke-width="5"/>`;
}

/**
 * Le revolver de Lilith, braqué droit sur nous, vu entièrement de face : guidon,
 * bouche du canon, barillet derrière, puis pontet et crosse en dessous. Tenu
 * contre son flanc. Caché tant que office.js ne pose pas `is-aiming`.
 */
function revolver(mid) {
    const steel = 'fill="url(#oSteel)" stroke="#0b0c0f" stroke-width="4" stroke-linejoin="round"';

    // Le barillet (axe en y = 24) : la 6e chambre, en haut, est dans le canon
    let chambers = "";
    let flutes = "";

    for (let i = 1; i < 6; i++) {
        const angle = i * Math.PI / 3 - Math.PI / 2;
        const x = (Math.cos(angle) * 43).toFixed(1);
        const y = (24 + Math.sin(angle) * 43).toFixed(1);

        chambers += `<circle cx="${x}" cy="${y}" r="13" fill="#060608" stroke="#9aa2ad" stroke-width="2.5"/>` +
            `<circle cx="${x}" cy="${y}" r="6.5" fill="url(#oLead)"/>`;
    }

    // Les cannelures, entre deux chambres
    for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3 - Math.PI / 3;

        flutes += `<circle cx="${(Math.cos(angle) * 68).toFixed(1)}" cy="${(24 + Math.sin(angle) * 68).toFixed(1)}" r="11" fill="#14161a" stroke="#0b0c0f" stroke-width="3"/>`;
    }

    // Quadrillage de la crosse, symétrique
    let checkering = "";

    for (let i = 0; i < 6; i++) {
        const y = 122 + i * 12;

        checkering += `M-24 ${y}L0 ${y + 14}L24 ${y}M-24 ${y + 14}L0 ${y}L24 ${y + 14}`;
    }

    // La flamme au bout du canon, au moment du tir
    const points = [...Array(18).keys()].map(function(i) {
        const angle = i * Math.PI / 9;
        const radius = i % 2 ? 42 : 120 - (i % 4) * 14;

        return `${(Math.cos(angle) * radius).toFixed(0)},${(Math.sin(angle) * radius - 20).toFixed(0)}`;
    });

    return `<g transform="translate(${mid - 68} 528) rotate(-12)"><g class="office-gun">
        <!-- Crosse en noyer, vue de face, et son armature -->
        <path d="M-24 84H24L36 184Q36 204 0 206Q-36 204 -36 184Z" fill="url(#oWalnut)" stroke="#1a0b04" stroke-width="5" stroke-linejoin="round"/>
        <path d="${checkering}" fill="none" stroke="#2a1206" stroke-width="2" opacity="0.55"/>
        <path d="M-7 84H7L9 204H-9Z" ${steel}/>
        <circle cy="160" r="6" fill="#d9ac53" stroke="#5a3d0c" stroke-width="2.5"/>

        <!-- Pontet et détente, sur la tranche -->
        <path d="M-14 80V112Q-14 128 0 128Q14 128 14 112V80" fill="none" stroke="#0b0c0f" stroke-width="13"/>
        <path d="M-14 80V112Q-14 128 0 128Q14 128 14 112V80" fill="none" stroke="url(#oSteel)" stroke-width="7"/>
        <rect x="-4" y="86" width="8" height="32" rx="4" ${steel}/>

        <!-- Chien armé et carcasse, derrière le barillet -->
        <path d="M-9 -60V-78Q0 -84 9 -78V-60Z" ${steel}/>
        <path d="M-30 -52Q0 -66 30 -52L30 94Q0 104 -30 94Z" ${steel}/>

        <!-- Barillet -->
        <circle cy="24" r="68" ${steel}/>
        ${flutes}
        <circle cy="24" r="60" fill="none" stroke="#d5dbe2" stroke-width="1.5" opacity="0.5"/>
        ${chambers}

        <!-- Tige d'éjection, sous le canon -->
        <circle cy="24" r="13" ${steel}/><circle cy="24" r="5" fill="#0b0c0f"/>

        <!-- Canon : bouche, rayures et guidon -->
        <circle cy="-20" r="32" ${steel}/>
        <circle cy="-20" r="26" fill="none" stroke="#e3e8ee" stroke-width="2" opacity="0.7"/>
        <circle cy="-20" r="18" fill="#000" stroke="#6c7480" stroke-width="3"/>
        <path d="M0 -38v7M18 -20h-7M0 -2v-7M-18 -20h7" stroke="#4b515b" stroke-width="3"/>
        <path d="M-5 -50V-68H5V-50Z" ${steel}/>
        <path d="M-22 -34Q-14 -47 0 -48" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>

        <polygon class="office-muzzle" points="${points.join(" ")}" fill="#fff6c2" stroke="#ffb02e" stroke-width="8"/>
    </g></g>`;
}

/** Le stylo doré avec lequel Lilith signe la carte, posé sur le bureau. */
function signing(mid) {
    return `<g class="office-signing" transform="translate(${mid - 45} 694)">
        <g><g class="office-pen"><g>
            <g transform="rotate(-128) scale(1.35)">
                <path d="M0 0L17 -6H30V6H17Z" fill="url(#oGilt)" stroke="#5a3d0c"/>
                <path d="M2 0H18" stroke="#3b2806"/><circle cx="19" r="1.6" fill="#3b2806"/>
                <rect x="30" y="-7" width="14" height="14" rx="2" fill="#1c0c11"/>
                <rect x="44" y="-9" width="70" height="18" rx="9" fill="url(#oGilt)" stroke="#5a3d0c"/>
                <path d="M78 -9V9M84 -9V9" stroke="#1c0c11" stroke-width="3"/>
                <rect x="84" y="-13" width="28" height="4" rx="2" fill="#fff0bd"/>
                <path d="M50 -5H74" stroke="#fffbe8" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
            </g>
        </g></g></g>
    </g>`;
}

export function drawOffice(width) {
    const mid = width / 2;
    const window = Math.min(width * 0.82, 560);
    let svg = `<defs>
        <linearGradient id="oSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1440"/><stop offset="1" stop-color="#8a4a78"/></linearGradient>
        <linearGradient id="oWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b3620"/><stop offset="1" stop-color="#3f1d10"/></linearGradient>
        <linearGradient id="oLeather" x1="0" x2="1"><stop offset="0" stop-color="#4a1313"/><stop offset="0.5" stop-color="#7d2424"/><stop offset="1" stop-color="#420f0f"/></linearGradient>
        <radialGradient id="oShade" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.6"/></radialGradient>
        <linearGradient id="oSteel" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#aab3be"/><stop offset="0.28" stop-color="#4a515c"/><stop offset="0.5" stop-color="#7d8692"/><stop offset="0.75" stop-color="#2b2f37"/><stop offset="1" stop-color="#14161a"/></linearGradient>
        <linearGradient id="oWalnut" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stop-color="#3b1a0a"/><stop offset="0.45" stop-color="#8a4a22"/><stop offset="1" stop-color="#4a220e"/></linearGradient>
        <radialGradient id="oLead" cx="0.35" cy="0.35"><stop offset="0" stop-color="#e0b47a"/><stop offset="1" stop-color="#5a3d1c"/></radialGradient>
        <linearGradient id="oSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c1a1c"/><stop offset="1" stop-color="#2a0809"/></linearGradient>
        <radialGradient id="oSeat" cy="0.35" r="0.8"><stop offset="0" stop-color="#7d2424"/><stop offset="1" stop-color="#3a0e10"/></radialGradient>
        <linearGradient id="oGilt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0bd"/><stop offset="0.45" stop-color="#d9ac53"/><stop offset="1" stop-color="#7a5418"/></linearGradient>
        <radialGradient id="oGlow"><stop offset="0" stop-color="#ffe39a" stop-opacity="0.6"/><stop offset="1" stop-color="#ffe39a" stop-opacity="0"/></radialGradient>
    </defs>`;

    svg += rect(0, 0, width, 780, "#2c1520") + rect(0, 600, width, 180, "#48231a");

    for (let x = mid % 110 - 110; x < width; x += 110) {
        svg += rect(x + 12, 620, 86, 140, "none", 'stroke="#6b3825" stroke-width="5"');
        svg += `<path d="M${x} 0V600" stroke="#3a1c2a" stroke-width="22"/>`;
    }

    // Parquet et tapis
    svg += rect(0, 780, width, 220, "#2b1710") +
        `<path d="M${mid - 330} 800h660L${mid + 470} 1000h-940z" fill="#6e1224" stroke="#d9ac53" stroke-width="8"/>`;

    svg += skyline(mid - window / 2, window) + curtain(mid - window / 2 - 45, "left") + curtain(mid + window / 2 + 45, "right") +
        rect(mid - window / 2 - 60, 45, window + 120, 16, "#d9ac53", 'rx="8"');

    // Clair de lune sur le parquet, lustre
    svg += `<path d="M${mid - window / 2 + 40} 800h${window - 80}l90 200h${-window - 100}z" fill="#9fb4ff" opacity="0.07"/>` + chandelier(mid);

    const free = mid - window / 2 - 60;

    if (free > 190) {
        svg += portrait((free - 150) / 2, TEXTES.qg.bureau.portraits[0]) + portrait(width - (free + 150) / 2, TEXTES.qg.bureau.portraits[1]);
    }

    // Sur grand écran, les côtés sont meublés
    if (free > 300) {
        svg += bookcase(30, Math.min(free - 170, 230)) + bookcase(width - 30 - Math.min(free - 170, 230), Math.min(free - 170, 230)) +
            globe(free - 60) + plant(width - free + 60);
    } else if (free > 90) {
        svg += plant(60) + globe(width - 75);
    }

    svg += chair(mid);

    // Une fois le dessin inséré dans la page, on remet le fauteuil à son angle
    queueMicrotask(() => placeChair(byId("officeArt")));

    // Vignettage : l'attention reste sur le fauteuil
    return svg + desk(width, mid) + `<rect width="${width}" height="1000" fill="url(#oShade)" pointer-events="none"/>` + revolver(mid) + signing(mid);
}
