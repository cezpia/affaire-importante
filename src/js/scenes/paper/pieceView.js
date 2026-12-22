/**
 * Affichage des morceaux du papier déchiré.
 *
 * `installPaperDefs` met UNE FOIS dans la page (dans un SVG caché) la brochure et
 * la forme de découpe de chaque morceau. Ensuite chaque morceau affiché est un
 * petit SVG qui réutilise la brochure, découpée à sa forme (donc léger, et le
 * même dessin sert dans la fouille et dans le puzzle).
 */

import { brochureMarkup } from "./brochure.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const BROCHURE_ID = "paper-brochure";

let installed = false;

/**
 * @param {ReturnType<import("./tornPaper.js").createTornPaper>} paper
 */
export function installPaperDefs(paper) {
    if (installed) {
        return;
    }

    installed = true;

    const svg = document.createElementNS(SVG_NS, "svg");

    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    svg.style.pointerEvents = "none";

    const clips = paper.pieces.map(function(piece) {
        return `<clipPath id="paper-clip-${piece.index}"><path d="${piece.clipPath}"/></clipPath>`;
    }).join("");

    svg.innerHTML = `<defs><g id="${BROCHURE_ID}">${brochureMarkup(paper.width, paper.height)}</g>${clips}</defs>`;

    document.body.append(svg);
}

/**
 * Un morceau, dessiné avec sa marge (pour que les déchirures ne soient pas coupées).
 * Le centre du SVG est le centre de la case du morceau : on peut le faire tourner autour.
 *
 * @param {ReturnType<import("./tornPaper.js").createTornPaper>} paper
 * @param {ReturnType<import("./tornPaper.js").createTornPaper>["pieces"][number]} piece
 * @param {number} scale Taille d'affichage / taille d'origine
 * @returns {SVGSVGElement}
 */
export function createPieceElement(paper, piece, scale) {
    const margin = paper.margin;
    const width = paper.cellWidth + margin * 2;
    const height = paper.cellHeight + margin * 2;
    const svg = document.createElementNS(SVG_NS, "svg");

    svg.classList.add("paper-piece");
    svg.setAttribute("viewBox", `${piece.originX - margin} ${piece.originY - margin} ${width} ${height}`);
    svg.setAttribute("width", (width * scale).toFixed(1));
    svg.setAttribute("height", (height * scale).toFixed(1));
    svg.setAttribute("aria-hidden", "true");

    // Le bord déchiré est souligné d'un liseré blanc : la fibre du papier
    svg.innerHTML = `
        <g clip-path="url(#paper-clip-${piece.index})">
            <use href="#${BROCHURE_ID}"/>
            <path d="${piece.tornPath}" fill="none" stroke="#fffdf4" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
        </g>`;

    return svg;
}
