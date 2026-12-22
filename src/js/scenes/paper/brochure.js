/**
 * La brochure déchirée : une publicité pour du papier toilette (« DOUCEFESSE »).
 *
 * Dessinée en SVG pour n'importe quelle taille (largeur × hauteur) : toutes les
 * positions sont des fractions de la largeur / hauteur, donc la brochure suit
 * le nombre de morceaux choisi dans config.js. Contenu de confiance (texte fixe).
 */

import { TEXTES } from "../../data/textes.js";

/**
 * @param {number} width
 * @param {number} height
 * @returns {string} Éléments SVG (à mettre dans un <g>), en coordonnées 0..width / 0..height
 */
export function brochureMarkup(width, height) {
    const text = TEXTES.brochure;
    const X = function(fraction) { return (fraction * width).toFixed(1); };
    const Y = function(fraction) { return (fraction * height).toFixed(1); };
    const unit = Math.min(width / 1.5, height);     // « 1 » = la hauteur d'une brochure 3:2
    const S = function(fraction) { return (fraction * unit).toFixed(1); };

    // Un petit cœur centré en (cx, cy)
    function heart(cx, cy, size, color) {
        return `<path transform="translate(${X(cx)} ${Y(cy)}) scale(${(size * unit / 20).toFixed(3)})" fill="${color}"
            d="M0,6 C-12,-4 -6,-12 0,-6 C6,-12 12,-4 0,6 Z"/>`;
    }

    // Un rouleau vu de face : feuilles enroulées, carton, trou
    function roll(cx, cy, radius) {
        const r = radius * unit;

        return `<g transform="translate(${X(cx)} ${Y(cy)})">
            <circle r="${r.toFixed(1)}" fill="#fffdf8" stroke="#e5b3cb" stroke-width="${(r * 0.05).toFixed(1)}"/>
            <circle r="${(r * 0.8).toFixed(1)}" fill="none" stroke="#f2d2e1" stroke-width="${(r * 0.04).toFixed(1)}"/>
            <circle r="${(r * 0.62).toFixed(1)}" fill="none" stroke="#f2d2e1" stroke-width="${(r * 0.04).toFixed(1)}"/>
            <circle r="${(r * 0.45).toFixed(1)}" fill="none" stroke="#f2d2e1" stroke-width="${(r * 0.04).toFixed(1)}"/>
            <circle r="${(r * 0.33).toFixed(1)}" fill="#d6b48c" stroke="#a98659" stroke-width="${(r * 0.03).toFixed(1)}"/>
            <circle r="${(r * 0.22).toFixed(1)}" fill="#7d6244"/>
        </g>`;
    }

    // Étoile à 14 branches pour la pastille « nouveau »
    function burst(cx, cy, outer, inner) {
        const points = [];

        for (let k = 0; k < 28; k++) {
            const angle = (Math.PI * 2 * k) / 28;
            const radius = (k % 2 === 0 ? outer : inner) * unit;

            points.push((cx * width + Math.cos(angle) * radius).toFixed(1) + "," + (cy * height + Math.sin(angle) * radius).toFixed(1));
        }

        return points.join(" ");
    }

    const hearts = [
        [0.07, 0.14, 0.05, "#f48fb1"], [0.93, 0.13, 0.04, "#f48fb1"], [0.31, 0.46, 0.035, "#f7b7cf"],
        [0.7, 0.45, 0.04, "#f7b7cf"], [0.06, 0.9, 0.04, "#f48fb1"], [0.95, 0.9, 0.05, "#f48fb1"],
        [0.5, 0.45, 0.03, "#f48fb1"], [0.22, 0.2, 0.025, "#f7b7cf"], [0.8, 0.22, 0.03, "#f7b7cf"]
    ].map(function(heartData) {
        return heart(heartData[0], heartData[1], heartData[2], heartData[3]);
    }).join("");

    return `
        <defs>
            <linearGradient id="brochure-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ffe1ee"/>
                <stop offset="0.55" stop-color="#fff3e6"/>
                <stop offset="1" stop-color="#dff0ff"/>
            </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#brochure-bg)"/>
        <rect x="${X(0.025)}" y="${Y(0.035)}" width="${X(0.95)}" height="${Y(0.93)}" rx="${S(0.03)}"
              fill="none" stroke="#e0679c" stroke-width="${S(0.012)}" stroke-dasharray="${S(0.04)} ${S(0.025)}"/>
        ${hearts}

        <text x="${X(0.5)}" y="${Y(0.215)}" text-anchor="middle" font-family="Playfair Display, serif" font-weight="800"
              font-size="${S(0.15)}" fill="#d63a86" stroke="#ffffff" stroke-width="${S(0.012)}" paint-order="stroke">${text.marque}</text>
        <text x="${X(0.5)}" y="${Y(0.31)}" text-anchor="middle" font-family="Playfair Display, serif" font-style="italic"
              font-size="${S(0.054)}" fill="#6b3a5e">${text.slogan}</text>

        <polygon points="${burst(0.16, 0.63, 0.15, 0.115)}" fill="#ffd84a" stroke="#e0a800" stroke-width="${S(0.01)}"/>
        <text x="${X(0.16)}" y="${Y(0.61)}" text-anchor="middle" font-family="Work Sans, sans-serif" font-weight="900"
              font-size="${S(0.046)}" fill="#c2185b" transform="rotate(-8 ${X(0.16)} ${Y(0.61)})">${text.nouveau}</text>
        <text x="${X(0.16)}" y="${Y(0.675)}" text-anchor="middle" font-family="Work Sans, sans-serif" font-weight="700"
              font-size="${S(0.034)}" fill="#7a3b00" transform="rotate(-8 ${X(0.16)} ${Y(0.675)})">${text.epaisseurs}</text>

        ${roll(0.42, 0.72, 0.11)}
        ${roll(0.585, 0.72, 0.11)}
        ${roll(0.5, 0.54, 0.11)}

        <g transform="rotate(-6 ${X(0.84)} ${Y(0.63)})">
            <rect x="${X(0.7)}" y="${Y(0.5)}" width="${X(0.28)}" height="${Y(0.27)}" rx="${S(0.03)}" fill="#e84a5f" stroke="#a31d34" stroke-width="${S(0.01)}"/>
            <circle cx="${X(0.725)}" cy="${Y(0.545)}" r="${S(0.015)}" fill="#fff3e6"/>
            <text x="${X(0.84)}" y="${Y(0.635)}" text-anchor="middle" font-family="Work Sans, sans-serif" font-weight="900"
                  font-size="${S(0.1)}" fill="#ffffff">${text.prix}</text>
            <text x="${X(0.84)}" y="${Y(0.71)}" text-anchor="middle" font-family="Work Sans, sans-serif" font-weight="700"
                  font-size="${S(0.04)}" fill="#ffe6ea">${text.lot}</text>
        </g>

        <text x="${X(0.5)}" y="${Y(0.885)}" text-anchor="middle" font-family="Playfair Display, serif" font-weight="700"
              font-size="${S(0.054)}" fill="#a83270">${text.accroche}</text>
        <text x="${X(0.5)}" y="${Y(0.935)}" text-anchor="middle" font-family="Work Sans, sans-serif"
              font-size="${S(0.024)}" fill="#8a6d7e">${text.mentions}</text>
    `;
}
