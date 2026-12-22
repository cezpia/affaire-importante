/**
 * Génération procédurale d'une feuille déchirée en cols × rows morceaux.
 *
 * Principe : la feuille est découpée selon une grille. Chaque bord INTERNE de
 * la grille est une ligne brisée irrégulière, tirée au hasard (avec une graine
 * fixe, donc reproductible) et PARTAGÉE par les deux morceaux voisins : un morceau
 * la parcourt dans un sens, l'autre dans le sens inverse. Chaque déchirure est
 * unique, donc un bord ne s'emboîte qu'avec le bord d'en face. Les bords
 * extérieurs restent droits (ce sont les bords de la feuille d'origine).
 *
 * Les sommets internes de la grille sont aussi légèrement déplacés, pour que
 * les coins ne soient pas des angles droits parfaits.
 */

function createRandom(seed) {
    // mulberry32 : petit générateur pseudo-aléatoire à graine
    let state = seed >>> 0;

    return function random() {
        state = (state + 0x6D2B79F5) >>> 0;

        let value = state;

        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

function pointsToPath(points) {
    return points.map(function(point, i) {
        return (i === 0 ? "M" : "L") + point.x.toFixed(1) + " " + point.y.toFixed(1);
    }).join(" ");
}

/**
 * @param {object} options
 * @param {number} options.cols
 * @param {number} options.rows
 * @param {number} options.cellWidth
 * @param {number} options.cellHeight
 * @param {number} options.seed
 */
export function createTornPaper({ cols, rows, cellWidth, cellHeight, seed }) {
    const random = createRandom(seed);
    const minSide = Math.min(cellWidth, cellHeight);

    // Les déchirures dépassent un peu de la case : on garde cette marge autour de chaque morceau
    const margin = Math.ceil(minSide * 0.22);
    const vertexJitter = minSide * 0.07;
    const tearAmplitude = minSide * 0.05;
    const tearSteps = Math.max(8, Math.round(minSide / 20));

    const centered = function() {
        return random() * 2 - 1;
    };

    // Sommets de la grille ; seuls les sommets intérieurs sont déplacés
    const vertices = [];

    for (let j = 0; j <= rows; j++) {
        vertices[j] = [];

        for (let i = 0; i <= cols; i++) {
            const inside = i > 0 && i < cols && j > 0 && j < rows;

            vertices[j][i] = {
                x: i * cellWidth + (inside ? centered() * vertexJitter : 0),
                y: j * cellHeight + (inside ? centered() * vertexJitter : 0)
            };
        }
    }

    // Ligne brisée irrégulière entre deux sommets
    function tear(a, b) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.hypot(dx, dy);
        const nx = -dy / length;
        const ny = dx / length;
        const points = [a];

        for (let k = 1; k < tearSteps; k++) {
            const t = (k + centered() * 0.3) / tearSteps;
            let offset = centered() * tearAmplitude;

            if (random() < 0.2) {
                offset *= 1.9;   // de temps en temps, une pointe plus marquée
            }

            points.push({ x: a.x + dx * t + nx * offset, y: a.y + dy * t + ny * offset });
        }

        points.push(b);

        return points;
    }

    // Bords horizontaux horizontal[j][i] : du sommet (i, j) au sommet (i+1, j), tous parcourus vers la droite
    // Bords verticaux vertical[j][i]     : du sommet (i, j) au sommet (i, j+1), tous parcourus vers le bas
    const horizontal = [];
    const vertical = [];

    for (let j = 0; j <= rows; j++) {
        horizontal[j] = [];

        for (let i = 0; i < cols; i++) {
            const a = vertices[j][i];
            const b = vertices[j][i + 1];

            horizontal[j][i] = (j === 0 || j === rows) ? [a, b] : tear(a, b);
        }
    }

    for (let j = 0; j < rows; j++) {
        vertical[j] = [];

        for (let i = 0; i <= cols; i++) {
            const a = vertices[j][i];
            const b = vertices[j + 1][i];

            vertical[j][i] = (i === 0 || i === cols) ? [a, b] : tear(a, b);
        }
    }

    const pieces = [];

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            // Les 4 côtés, dans le sens horaire. Le haut et la droite sont parcourus
            // dans le sens de stockage ; le bas et la gauche à l'envers.
            const sides = [
                { points: horizontal[row][col], torn: row > 0 },
                { points: vertical[row][col + 1], torn: col < cols - 1 },
                { points: horizontal[row + 1][col].slice().reverse(), torn: row < rows - 1 },
                { points: vertical[row][col].slice().reverse(), torn: col > 0 }
            ];

            const outline = [];

            sides.forEach(function(side) {
                side.points.forEach(function(point, k) {
                    // le premier point d'un côté est le dernier du côté précédent
                    if (k > 0 || outline.length === 0) {
                        outline.push(point);
                    }
                });
            });

            pieces.push({
                index: row * cols + col,
                col,
                row,
                originX: col * cellWidth,
                originY: row * cellHeight,
                clipPath: pointsToPath(outline) + " Z",
                tornPath: sides
                    .filter(function(side) { return side.torn; })
                    .map(function(side) { return pointsToPath(side.points); })
                    .join(" ")
            });
        }
    }

    return {
        cols,
        rows,
        cellWidth,
        cellHeight,
        margin,
        width: cols * cellWidth,
        height: rows * cellHeight,
        pieces
    };
}
