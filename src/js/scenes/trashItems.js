/**
 * Les déchets de la poubelle : petits dessins SVG (viewBox 0 0 100 100).
 * Contenu fixe et de confiance. Ils cachent les morceaux de papier (ou rien du tout).
 */

export const TRASH_ITEMS = [
    {
        id: "banane",
        svg: `<path d="M14,60 Q40,96 88,40 Q94,33 86,31 Q60,62 20,47 Q10,50 14,60Z" fill="#f4d03f" stroke="#a8861a" stroke-width="3" stroke-linejoin="round"/>
              <path d="M86,31 L91,20" stroke="#6b4f1a" stroke-width="6" stroke-linecap="round"/>
              <path d="M30,56 Q50,72 70,52" fill="none" stroke="#c9a52a" stroke-width="2"/>`
    },
    {
        id: "conserve",
        svg: `<path d="M24,28 V74 Q50,90 76,74 V28Z" fill="#aeb7bc" stroke="#5d676d" stroke-width="3" stroke-linejoin="round"/>
              <path d="M24,46 Q50,58 76,46 V62 Q50,74 24,62Z" fill="#d8493c" stroke="#8d2a21" stroke-width="2"/>
              <ellipse cx="50" cy="28" rx="26" ry="8" fill="#d3d9dc" stroke="#5d676d" stroke-width="3"/>
              <ellipse cx="50" cy="28" rx="18" ry="4.5" fill="#7c868c"/>`
    },
    {
        id: "arete",
        svg: `<path d="M16,50 H76" stroke="#efe9d8" stroke-width="5" stroke-linecap="round"/>
              <path d="M30,50 L40,30 M42,50 L52,28 M54,50 L64,30 M30,50 L40,70 M42,50 L52,72 M54,50 L64,70"
                    stroke="#efe9d8" stroke-width="4" stroke-linecap="round" fill="none"/>
              <circle cx="82" cy="50" r="10" fill="#efe9d8" stroke="#b9b29c" stroke-width="2"/>
              <circle cx="85" cy="47" r="2.5" fill="#3b3b3b"/>
              <path d="M16,50 L6,38 V62Z" fill="#efe9d8"/>`
    },
    {
        id: "boulePapier",
        svg: `<path d="M22,40 L36,20 L58,16 L78,28 L84,52 L72,76 L48,84 L26,72 L16,56Z" fill="#e8e4d8" stroke="#8d8778" stroke-width="3" stroke-linejoin="round"/>
              <path d="M36,20 L44,44 L22,40 M58,16 L52,40 L78,28 M44,44 L60,60 L84,52 M60,60 L48,84 M26,72 L44,44"
                    fill="none" stroke="#aaa391" stroke-width="2"/>`
    },
    {
        id: "trognon",
        svg: `<path d="M50,16 C22,16 22,42 38,46 L62,46 C78,42 78,16 50,16Z" fill="#d94a3d" stroke="#7a1f18" stroke-width="3" stroke-linejoin="round"/>
              <rect x="38" y="46" width="24" height="20" fill="#efe3c0" stroke="#a89868" stroke-width="2"/>
              <path d="M38,66 C20,70 24,92 50,90 C76,92 80,70 62,66Z" fill="#d94a3d" stroke="#7a1f18" stroke-width="3" stroke-linejoin="round"/>
              <path d="M50,16 Q50,8 58,5" stroke="#5c3a1c" stroke-width="4" fill="none" stroke-linecap="round"/>
              <ellipse cx="46" cy="55" rx="2" ry="3.5" fill="#4a2d12"/><ellipse cx="55" cy="55" rx="2" ry="3.5" fill="#4a2d12"/>`
    },
    {
        id: "capsule",
        svg: `<circle cx="50" cy="50" r="32" fill="#c8a24a" stroke="#6e5518" stroke-width="3"/>
              <circle cx="50" cy="50" r="23" fill="#e3c570" stroke="#9a7a2a" stroke-width="2"/>
              <path d="M50,18 L54,26 L62,20 L63,30 L73,28 L70,38 L80,42 L72,48 L80,56 L70,58 L72,68 L62,66 L60,76 L52,70 L46,78 L42,68 L32,72 L34,62 L22,58 L30,50 L20,44 L30,40 L26,30 L36,32 L38,22 L46,28Z"
                    fill="none" stroke="#9a7a2a" stroke-width="1.5" opacity="0.7"/>`
    },
    {
        id: "chaussette",
        svg: `<path d="M34,10 H64 V52 Q64,62 82,70 Q94,78 86,90 Q70,96 52,86 Q34,76 34,62Z" fill="#6c8ed6" stroke="#33497a" stroke-width="3" stroke-linejoin="round"/>
              <rect x="34" y="10" width="30" height="14" fill="#e8ecf7" stroke="#33497a" stroke-width="3"/>
              <path d="M38,34 H60 M38,42 H60" stroke="#e8ecf7" stroke-width="3"/>`
    },
    {
        id: "brique",
        svg: `<path d="M28,36 L50,18 L72,36 V90 H28Z" fill="#f4f6f8" stroke="#5c6c80" stroke-width="3" stroke-linejoin="round"/>
              <path d="M28,36 H72" stroke="#5c6c80" stroke-width="3"/>
              <rect x="28" y="52" width="44" height="22" fill="#4a86d6"/>
              <circle cx="50" cy="63" r="6" fill="#f4f6f8"/>
              <path d="M44,18 H56 V10 H44Z" fill="#d7dde3" stroke="#5c6c80" stroke-width="2"/>`
    },
    {
        id: "yaourt",
        svg: `<path d="M26,32 H74 L66,90 H34Z" fill="#f2f2f2" stroke="#6c6c6c" stroke-width="3" stroke-linejoin="round"/>
              <path d="M24,28 H76 V36 H24Z" fill="#c9c9c9" stroke="#6c6c6c" stroke-width="3"/>
              <path d="M30,52 H70 L67,72 H33Z" fill="#f08cb1"/>
              <circle cx="50" cy="62" r="5" fill="#fff"/>`
    }
];
