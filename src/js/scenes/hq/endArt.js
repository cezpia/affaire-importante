/**
 * Fonds de l'écran de fin : éclaboussures et coulures de sang, ou pattes dorées.
 */

/** Une tache ronde entourée de gouttes. */
function splat(x, y, r, turn) {
    let svg = `<circle cx="${x}" cy="${y}" r="${r}"/>`;

    for (let i = 0; i < 11; i++) {
        const angle = turn + i * 0.571;
        const far = r * (1.15 + ((i * 7) % 5) * 0.22);
        const px = x + Math.cos(angle) * far;
        const py = y + Math.sin(angle) * far;

        svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * (0.08 + (i % 3) * 0.07)).toFixed(1)}"/>`;

        if (i % 2 === 0) {
            svg += `<path d="M${x} ${y}L${px.toFixed(1)} ${py.toFixed(1)}" stroke-width="${(r * 0.14).toFixed(1)}" stroke-linecap="round"/>`;
        }
    }

    return svg;
}

export function drawBlood(width) {
    let svg = `<rect width="${width}" height="1000" fill="#0c0204"/><g fill="#8f0a14" stroke="#8f0a14">`;

    // Nappe en haut, d'où partent les coulures
    svg += `<path d="M0 0H${width}V70Q${width * 0.75} 120 ${width * 0.5} 75T0 95Z" stroke="none"/>`;

    for (let x = 30, i = 0; x < width; x += 74, i++) {
        const length = 130 + ((i * 137) % 260);
        const w = 14 + ((i * 11) % 18);

        svg += `<g class="end-drip" style="animation-delay:${(i % 7) * 0.25}s">
            <path d="M${x} 40h${w}v${length}a${w / 2} ${w / 2} 0 0 1 ${-w} 0z" stroke="none"/>
        </g>`;
    }

    svg += splat(width * 0.12, 720, 62, 0.3) + splat(width * 0.9, 430, 48, 1.4) + splat(width * 0.8, 880, 80, 2.2) +
        splat(width * 0.07, 330, 30, 4) + splat(width * 0.55, 960, 44, 5);

    return svg + "</g>";
}

export function drawPaws(width) {
    let svg = `<defs><radialGradient id="eGlow"><stop offset="0" stop-color="#7d1a2e"/><stop offset="1" stop-color="#14060c"/></radialGradient></defs>
        <rect width="${width}" height="1000" fill="url(#eGlow)"/>`;

    for (let i = 0; i < 26; i++) {
        const x = (i * 397) % width;
        const y = (i * 233) % 1000;

        svg += `<g transform="translate(${x} ${y}) rotate(${(i * 47) % 60 - 30}) scale(${0.6 + (i % 4) * 0.2})" fill="#d9ac53" opacity="0.18">
            <ellipse cy="12" rx="22" ry="18"/><circle cx="-24" cy="-10" r="9"/><circle cx="-8" cy="-22" r="10"/><circle cx="12" cy="-22" r="10"/><circle cx="27" cy="-8" r="9"/>
        </g>`;
    }

    return svg;
}
