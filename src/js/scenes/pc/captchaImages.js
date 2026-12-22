/**
 * Les 9 vignettes du captcha : 4 chats et 5 humains au service d'un chat,
 * dessinées en SVG (contenu fixe du jeu, inséré en innerHTML).
 *
 * `human: true` = à sélectionner. Les humains ont tous la même teinte : seuls
 * leur corvée, leurs cheveux et leurs habits changent.
 */

const SKIN = "#f2c9a0";

// Fond (mur + sol) commun aux vignettes
function scene(wall, floor, content) {
    return `<rect width="100" height="100" fill="${wall}"/><rect y="74" width="100" height="26" fill="${floor}"/>${content}`;
}

// Un humain debout, centré en x = 50 ; `arms` = chemin des deux bras
function human({ shirt, hair, arms }) {
    return `
        <path d="M40 66h9v26h-9zM51 66h9v26h-9z" fill="#3b4660"/>
        <rect x="36" y="38" width="28" height="32" rx="9" fill="${shirt}"/>
        <circle cx="50" cy="25" r="12" fill="${SKIN}"/>
        <path d="${hair}" fill="#4a2f22"/>
        <circle cx="46" cy="26" r="1.5" fill="#2a1a14"/><circle cx="54" cy="26" r="1.5" fill="#2a1a14"/>
        <path d="M46 31q4 3 8 0" fill="none" stroke="#2a1a14" stroke-width="1.2" stroke-linecap="round"/>
        <path d="${arms}" fill="none" stroke="${SKIN}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// Tête de chat, centrée en (x, y)
function catHead(x, y, r, fur, eye = "#7ccf5a") {
    return `<g transform="translate(${x} ${y}) scale(${r / 20})">
        <path d="M-19 -4L-17 -25L-4 -17zM19 -4L17 -25L4 -17z" fill="${fur}"/>
        <path d="M-15 -11L-14 -20L-8 -16zM15 -11L14 -20L8 -16z" fill="#f3a6b8"/>
        <ellipse rx="20" ry="18" fill="${fur}"/>
        <ellipse cx="-7" cy="-3" rx="4" ry="5" fill="${eye}"/><ellipse cx="7" cy="-3" rx="4" ry="5" fill="${eye}"/>
        <path d="M-7 -7v8M7 -7v8" stroke="#14100c" stroke-width="2" stroke-linecap="round"/>
        <path d="M-3 5h6l-3 3z" fill="#e8788f"/>
        <path d="M0 8q-3 4 -6 1M0 8q3 4 6 1" fill="none" stroke="#3a2a22" stroke-width="1"/>
        <path d="M-9 6l-17 -2M-9 9l-16 3M9 6l17 -2M9 9l16 3" stroke="#f4efe6" stroke-width="0.8"/>
    </g>`;
}

export const CAPTCHA_IMAGES = [
    /* ---------- Les chats ---------- */
    {
        human: false,   // roux, gros plan
        svg: scene("#8fc3d9", "#6f9fb5", `<ellipse cx="50" cy="100" rx="34" ry="34" fill="#e08a3c"/>${catHead(50, 52, 32, "#e99a48")}
            <path d="M50 25v11M40 27l3 9M60 27l-3 9" stroke="#b9661f" stroke-width="3" stroke-linecap="round"/>`)
    },
    {
        human: false,   // noir, assis à la fenêtre
        svg: scene("#3d4f7d", "#c9a26b", `<circle cx="78" cy="20" r="10" fill="#fff3c4"/>
            <path d="M66 74q22 2 16 -20" fill="none" stroke="#1d1a22" stroke-width="7" stroke-linecap="round"/>
            <path d="M32 76c0-28 8-38 18-38s18 10 18 38z" fill="#1d1a22"/>${catHead(50, 36, 19, "#24202a", "#f2c53d")}`)
    },
    {
        human: false,   // blanc, endormi sur un coussin
        svg: scene("#e7c9d3", "#b98aa0", `<ellipse cx="50" cy="78" rx="44" ry="15" fill="#7b4f8f"/>
            <ellipse cx="55" cy="64" rx="30" ry="18" fill="#f4f1ec"/>
            <path d="M84 66q-2 16 -30 12" fill="none" stroke="#e6e0d8" stroke-width="7" stroke-linecap="round"/>
            <path d="M18 60l1-18 12 9zM44 51l11-10 2 18z" fill="#f4f1ec"/>
            <circle cx="36" cy="63" r="18" fill="#fbf9f5"/>
            <path d="M25 62q4 4 8 0M39 62q4 4 8 0M34 70q2 2 4 0" fill="none" stroke="#4a3a34" stroke-width="1.6" stroke-linecap="round"/>
            <text x="70" y="32" font-family="monospace" font-size="14" fill="#5a3b70">z z</text>`)
    },
    {
        human: false,   // tigré gris, dans un carton
        svg: scene("#cfd8c0", "#9a8467", `${catHead(50, 46, 24, "#9b938a")}
            <path d="M50 26v9M42 28l2 7M58 28l-2 7" stroke="#5d564f" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M18 58h64v34H18z" fill="#c4935a"/><path d="M18 58l-10-9h22l8 9zM82 58l10-9H70l-8 9z" fill="#dcae74"/>
            <path d="M45 58h10v34H45z" fill="#e8c897"/>
            <circle cx="33" cy="58" r="6" fill="#9b938a"/><circle cx="67" cy="58" r="6" fill="#9b938a"/>`)
    },

    /* ---------- Les humains ---------- */
    {
        human: true,   // ouvre une boîte de pâtée
        svg: scene("#f3e2b8", "#b9845a", `${human({ shirt: "#4f8a6d", hair: "M38 25q-1-15 12-15t12 15q-5-7-12-7t-12 7z", arms: "M39 45L29 58L45 56M61 45L71 58L55 56" })}
            <rect x="42" y="50" width="16" height="13" rx="2" fill="#c9ced6"/><rect x="42" y="54" width="16" height="5" fill="#c8453d"/>
            <ellipse cx="50" cy="50" rx="8" ry="2.4" fill="#e8ebf0"/>`)
    },
    {
        human: true,   // nettoie la litière
        svg: scene("#bfd3e6", "#8d8f99", `<g transform="translate(-10 0)">${human({ shirt: "#c8604a", hair: "M38 24q0-15 14-14q12 2 10 14l-4-6q-10 3-20 6z", arms: "M39 45L31 58M61 45L72 58" })}</g>
            <path d="M62 58l16 16" stroke="#5a5f6a" stroke-width="3"/><path d="M73 72l12-3 3 10-11 3z" fill="#5a9bd8"/>
            <path d="M58 80h38l-5 14H63z" fill="#7b5ea8"/><ellipse cx="77" cy="80" rx="19" ry="4" fill="#d9c7a0"/>`)
    },
    {
        human: true,   // porte un sac de croquettes
        svg: scene("#d9c6e6", "#7d6a8f", `${human({ shirt: "#3f6b8f", hair: "M37 40q-4-32 13-31t13 31l-5-2q4-18-8-20t-8 20z", arms: "M39 44L27 58L42 68M61 44L73 58L58 68" })}
            <path d="M32 46h36l4 34H28z" fill="#d9a94a"/><path d="M32 46h36l-3 6H35z" fill="#b8862c"/>
            <path d="M39 66q11-11 22 0q-11 11-22 0zM61 66l7-6v12z" fill="#7a2f2a"/>`)
    },
    {
        human: true,   // agite un plumeau pour amuser Sa Majesté
        svg: scene("#cbe3cf", "#a9745a", `<g transform="translate(-8 0)">${human({ shirt: "#8a5aa8", hair: "M38 24q-3-14 12-14t12 14q-3-5-7-6l-2 4-3-5q-8 1-12 7z", arms: "M39 45L32 62M61 45L73 34" })}</g>
            <path d="M65 34L84 14" stroke="#6b4a2c" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M84 14q10-12 13-2q-4 8-13 2zM84 14q0-14 8-12q3 8-8 12zM84 14q12 0 10 9q-8 2-10-9z" fill="#e8567a"/>`)
    },
    {
        human: true,   // passe l'aspirateur sur les poils
        svg: scene("#f1d3c2", "#6f8f86", `<g transform="translate(-14 0)">${human({ shirt: "#3a3f55", hair: "M38 24q-1-14 12-14t12 14q-12-10-24 0z", arms: "M39 45L45 57L57 54M61 45L57 54" })}</g>
            <path d="M42 54L74 86" stroke="#8f949e" stroke-width="4" stroke-linecap="round"/>
            <path d="M68 82h22l4 10H64z" fill="#c8312f"/><circle cx="90" cy="93" r="3" fill="#24202a"/>`)
    }
];
