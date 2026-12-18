/* =========================================
   CARTE : trajet de l'appartement jusqu'au parc
   La carte est dessinée ici (SVG) et couvre tout l'écran.
   Le cadrage s'adapte au format de l'écran (téléphone,
   portrait ou paysage) pour toujours montrer le trajet.
   Le point bleu suit le trajet pendant 5 secondes
   (vitesse en cloche), puis le message d'arrivée
   apparaît et on passe à l'étape 3.
========================================= */

const CARTE_DUREE = 5000;   // durée du trajet, en ms

// Itinéraire : appartement (220, 160) -> entrée du parc (780, 440)
const CARTE_TRAJET = "M220 160 H400 V320 H620 V440 H780";

// Centre du trajet, et taille minimale à montrer (en unités de dessin)
const CARTE_CENTRE_X = 515;
const CARTE_CENTRE_Y = 265;
const CARTE_MIN_LARGEUR = 920;
const CARTE_MIN_HAUTEUR = 560;

// Lignes de la ville (les rues passent par ces coordonnées)
// La ville continue au-delà du trajet, pour remplir les écrans verticaux
const CARTE_X = [-1200, -900, -600, -300, 0, 90, 260, 400, 620, 800, 1000, 1200, 1500, 1800, 2200];
const CARTE_Y = [-1400, -1000, -700, -400, -200, 0, 80, 160, 320, 440, 560, 700, 900, 1100, 1400, 1800];
const CARTE_RETRAIT = 13;   // écart entre une rue et les bâtiments

// Noms des rues principales (clé = "h" + y ou "v" + x)
// pos = endroit où le nom commence, le long de la rue (en unités de dessin)
const CARTE_NOMS = {
    "h-1400": { nom: "erables", pos: 200 },
    "h-1000": { nom: "boulevardPasteur", pos: 350 },
    "h-700": { nom: "chenes", pos: 150 },
    "h-400": { nom: "moulin", pos: 700 },
    "h-200": { nom: "voltaire", pos: 120 },
    "h0": { nom: "jaures", pos: 250 },
    "h80": { nom: "peupliers", pos: 600 },
    "h160": { nom: "lilas", pos: 560 },
    "h320": { nom: "canal", majeure: true, pos: 700 },
    "h440": { nom: "platanes", pos: 60 },
    "h560": { nom: "gambetta", pos: 150 },
    "h700": { nom: "bouleaux", pos: 620 },
    "h900": { nom: "seine", pos: 250 },
    "h1100": { nom: "berlioz", pos: 700 },
    "h1400": { nom: "tilleuls", pos: 400 },
    "v-1200": { nom: "moliere", pos: 0 },
    "v-900": { nom: "foch", pos: -600 },
    "v-600": { nom: "ruePasteur", pos: -200 },
    "v-300": { nom: "gare", pos: -100 },
    "v0": { nom: "descartes", pos: 600 },
    "v90": { nom: "marche", pos: 500 },
    "v260": { nom: "carnot", pos: 900 },
    "v400": { nom: "victorHugo", pos: 400 },
    "v620": { nom: "sainteAnne", majeure: true, pos: 480 },
    "v800": { nom: "ecoles", pos: -300 },
    "v1000": { nom: "haussmann", pos: 600 },
    "v1200": { nom: "zola", pos: 100 },
    "v1500": { nom: "cerisiers", pos: 400 },
    "v1800": { nom: "ampere", pos: 0 }
};

/* ---------- Parcs et lacs de la ville ---------- */

// Arbres répartis dans un parc (toujours aux mêmes endroits)
function carteArbresParc(x, y, largeur, hauteur, nombre, graine) {
    let svg = "";

    for (let i = 0; i < nombre; i++) {
        const rayon = 7 + carteAlea(graine + i * 3) * 4;
        const cx = x + rayon + carteAlea(graine + i * 3 + 1) * (largeur - 2 * rayon);
        const cy = y + rayon + carteAlea(graine + i * 3 + 2) * (hauteur - 2 * rayon);

        svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rayon +
            '" fill="#a8d493" stroke="#92c47d" stroke-width="2"/>';
    }

    return svg;
}

// Parc rectangulaire avec ses arbres (sans nom)
function carteParc(x, y, largeur, hauteur, graine) {
    return '<rect x="' + x + '" y="' + y + '" width="' + largeur + '" height="' + hauteur +
        '" rx="6" fill="#c8e6b2"/>' +
        carteArbresParc(x, y, largeur, hauteur, 9, graine);
}

// Lac (ellipse bleue) avec son nom au centre
function carteLac(cx, cy, rx, ry, nom) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#aad3df"/>' +
        '<text class="map-lac" x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle">' + nom + '</text>';
}

// Tous les parcs et lacs ajoutés à la ville (dans les zones vides)
function carteLieux() {
    return carteParc(413, -687, 194, 274, 101) +
        carteParc(633, -687, 154, 274, 201) +
        carteParc(813, 713, 174, 174, 301) +
        carteParc(103, 573, 144, 114, 401) +
        carteLac(175, -550, 60, 40, t("carte.lieux.cygnes")) +
        carteLac(175, 1000, 65, 40, t("carte.lieux.roseaux"));
}

// Arbres du parc : [x, y, rayon]
const CARTE_ARBRES = [
    [670, 480, 9], [712, 500, 11], [760, 482, 8], [830, 470, 10], [900, 492, 9],
    [860, 540, 12], [700, 560, 10], [790, 575, 9], [920, 555, 11], [655, 530, 8]
];

/* ---------- Outils de dessin ---------- */

// Nombre "aléatoire" stable : la carte est toujours la même
function carteAlea(graine) {
    const x = Math.sin(graine * 12.9898) * 43758.5453;
    return x - Math.floor(x);
}

// Pâtés de maisons : chaque îlot est découpé en bâtiments
function carteBatiments() {
    // Couleurs un peu plus marquées que le terrain, pour que la ville se voie
    const couleurs = ["#dcd5c3", "#d3ccb8", "#e2dccb", "#cfc8b4"];
    let svg = "";
    let graine = 1;

    for (let i = 0; i < CARTE_X.length - 1; i++) {
        for (let j = 0; j < CARTE_Y.length - 1; j++) {
            const x0 = CARTE_X[i] + CARTE_RETRAIT;
            const y0 = CARTE_Y[j] + CARTE_RETRAIT;
            const largeur = CARTE_X[i + 1] - CARTE_RETRAIT - x0;
            const hauteur = CARTE_Y[j + 1] - CARTE_RETRAIT - y0;

            const colonnes = largeur > 150 ? 3 : 2;
            const lignes = hauteur > 120 ? 2 : 1;
            const espace = 5;

            const bw = (largeur - espace * (colonnes - 1)) / colonnes;
            const bh = (hauteur - espace * (lignes - 1)) / lignes;

            for (let c = 0; c < colonnes; c++) {
                for (let l = 0; l < lignes; l++) {
                    graine++;

                    // Quelques cours et terrains vides
                    if (carteAlea(graine) < 0.12) {
                        continue;
                    }

                    const couleur = couleurs[Math.floor(carteAlea(graine * 7) * couleurs.length)];

                    svg += '<rect x="' + (x0 + c * (bw + espace)) +
                        '" y="' + (y0 + l * (bh + espace)) +
                        '" width="' + bw + '" height="' + bh +
                        '" rx="2" fill="' + couleur + '" stroke="#d4cdbb" stroke-width="1"/>';
                }
            }
        }
    }

    return svg;
}

// Rues : bordure foncée, puis chaussée (blanche, ou jaune pour les avenues)
function carteRues() {
    const chemins = [];

    CARTE_Y.forEach(function(y) {
        const info = CARTE_NOMS["h" + y] || {};
        chemins.push({ d: "M-2000 " + y + " H3000", majeure: !!info.majeure });
    });

    CARTE_X.forEach(function(x) {
        const info = CARTE_NOMS["v" + x] || {};
        chemins.push({ d: "M" + x + " -2000 V3000", majeure: !!info.majeure });
    });

    // Ordre de dessin : les rues normales d'abord, puis les avenues
    // par-dessus (pour qu'aucune rue blanche ne passe au-dessus d'une avenue)
    const normales = chemins.filter(function(c) { return !c.majeure; });
    const avenues = chemins.filter(function(c) { return c.majeure; });

    function dessinerRues(liste, bordure, couleur, largeur, largeurBordure) {
        let svg = "";

        liste.forEach(function(c) {
            svg += '<path d="' + c.d + '" fill="none" stroke="' + bordure +
                '" stroke-width="' + largeurBordure + '"/>';
        });

        liste.forEach(function(c) {
            svg += '<path d="' + c.d + '" fill="none" stroke="' + couleur +
                '" stroke-width="' + largeur + '"/>';
        });

        return svg;
    }

    return dessinerRues(normales, "#d5cfbf", "#ffffff", 16, 22) +
        dessinerRues(avenues, "#e0b04a", "#fcd96a", 22, 28);
}

// Noms des rues principales, écrits le long de la chaussée
function carteNomsRues() {
    let svg = "";
    let i = 0;

    Object.keys(CARTE_NOMS).forEach(function(cle) {
        const info = CARTE_NOMS[cle];
        const horizontale = cle.charAt(0) === "h";
        const valeur = cle.slice(1);
        // Le tracé commence hors de l'écran (-1500) : le décalage est donc pos + 1500
        const d = horizontale ? "M-1500 " + valeur + " H2500" : "M" + valeur + " -1500 V2000";

        i++;
        svg += '<path id="rue-' + i + '" d="' + d + '" fill="none"/>';
        svg += '<text class="map-rue" dy="5"><textPath href="#rue-' + i +
            '" startOffset="' + (info.pos + 1500) + '">' + t("carte.rues." + info.nom) + '</textPath></text>';
    });

    return svg;
}

// Épingle rouge dont la pointe est en (x, y)
function cartePunaise(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="map-echelle">' +
        '<ellipse cx="0" cy="0" rx="7" ry="3" fill="rgba(0,0,0,0.3)"/>' +
        '<path d="M0 0 C-4 -6 -16 -16 -16 -30 A16 16 0 0 1 16 -30 C16 -16 4 -6 0 0 Z" fill="#ea4335" stroke="#ffffff" stroke-width="2"/>' +
        '<circle cx="0" cy="-30" r="6" fill="#ffffff"/>' +
        '</g></g>';
}

// Étiquette blanche au-dessus d'une épingle dont la pointe est en (x, y).
// Comme l'épingle, elle est dessinée en pixels (groupe .map-echelle) : elle reste
// à la même distance de la pointe sur tous les écrans, sans cacher la tête de l'épingle.
function carteEtiquette(x, y, largeur, texte) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="map-echelle">' +
        '<rect x="' + (-largeur / 2) + '" y="-68" width="' + largeur + '" height="30" rx="15" fill="#ffffff" stroke="#c9c2b2" stroke-width="1"/>' +
        '<text class="map-pastille" x="0" y="-48" text-anchor="middle">' + texte + '</text>' +
        '</g></g>';
}

// Dessine toute la carte dans le SVG
function dessinerCarte() {
    const svg = document.getElementById("mapSvg");

    svg.innerHTML =
        // Terrain
        '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f2efe8"/>' +

        // Bâtiments
        '<g>' + carteBatiments() + '</g>' +

        // Lac
        '<ellipse cx="900" cy="40" rx="80" ry="26" fill="#aad3df"/>' +
        '<text class="map-lac" x="900" y="45" text-anchor="middle">' + t("carte.lieux.pins") + '</text>' +

        // Autres parcs et lacs
        carteLieux() +

        // Parc des Pigeons
        '<rect x="640" y="456" width="300" height="144" rx="6" fill="#c8e6b2"/>' +
        '<path d="M640 520 C720 500 800 540 940 510 M760 456 V600" fill="none" stroke="#f3efe2" stroke-width="6"/>' +
        CARTE_ARBRES.map(function(a) {
            return '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + a[2] +
                '" fill="#a8d493" stroke="#92c47d" stroke-width="2"/>';
        }).join("") +

        // Rues et noms
        carteRues() +
        carteNomsRues() +

        // Trajet : bordure foncée puis trait bleu (animé)
        '<path d="' + CARTE_TRAJET + '" class="map-trajet map-trajet-bord"/>' +
        '<path id="mapRoute" d="' + CARTE_TRAJET + '" class="map-trajet map-trajet-trace"/>' +

        // Repères
        cartePunaise(220, 160) +
        carteEtiquette(220, 160, 140, t("carte.depart")) +
        cartePunaise(780, 440) +
        carteEtiquette(780, 440, 190, t("carte.arrivee")) +

        // Point qui suit le trajet
        '<g id="mapDot" transform="translate(220 160)"><g class="map-echelle">' +
        '<circle r="20" fill="#4d8ff5" opacity="0.25"/>' +
        '<circle r="9" fill="#1a73e8" stroke="#ffffff" stroke-width="3"/>' +
        '</g></g>';
}

/* ---------- Cadrage selon l'écran ---------- */

// Montre toujours le trajet entier, même sur un écran étroit.
// --k = nombre d'unités de dessin par pixel : les textes, pins
// et traits gardent ainsi une taille lisible à l'écran.
function ajusterCadrage() {
    const svg = document.getElementById("mapSvg");
    const largeurEcran = svg.clientWidth;
    const hauteurEcran = svg.clientHeight;

    // Écran caché : rien à faire, on recalculera à l'affichage
    if (!largeurEcran || !hauteurEcran) {
        return;
    }

    const ratio = largeurEcran / hauteurEcran;
    const largeurVue = Math.max(CARTE_MIN_LARGEUR, CARTE_MIN_HAUTEUR * ratio);
    const hauteurVue = largeurVue / ratio;

    svg.setAttribute("viewBox", [
        CARTE_CENTRE_X - largeurVue / 2,
        CARTE_CENTRE_Y - hauteurVue / 2,
        largeurVue,
        hauteurVue
    ].join(" "));

    const k = largeurVue / largeurEcran;
    svg.style.setProperty("--k", k);

    svg.querySelectorAll(".map-echelle").forEach(function(groupe) {
        groupe.setAttribute("transform", "scale(" + k + ")");
    });
}

dessinerCarte();

const carteSvg = document.getElementById("mapSvg");

if ("ResizeObserver" in window) {
    new ResizeObserver(ajusterCadrage).observe(carteSvg);
} else {
    window.addEventListener("resize", ajusterCadrage);
}

/* ---------- Animation ---------- */

const carteEcran = document.getElementById("mapScreen");
const carteTrajet = document.getElementById("mapRoute");
const carteTraits = document.querySelectorAll(".map-trajet");
const cartePoint = document.getElementById("mapDot");
const carteMessage = document.getElementById("mapArrival");
const carteBouton = document.getElementById("mapBouton");

// Vitesse en cloche : lent au départ et à l'arrivée, plus rapide au milieu
function vitesseEnCloche(t) {
    return t * t * (3 - 2 * t);
}

function openMap() {
    carteEcran.classList.add("visible");
    carteMessage.classList.remove("visible");
    ajusterCadrage();

    // Le trajet est "caché" au départ, puis se révèle en suivant le point
    const longueur = carteTrajet.getTotalLength();

    carteTraits.forEach(function(trait) {
        trait.style.strokeDasharray = String(longueur);
        trait.style.strokeDashoffset = String(longueur);
    });

    let debut = null;

    function animer(horodatage) {
        if (debut === null) {
            debut = horodatage;
        }

        const temps = Math.min((horodatage - debut) / CARTE_DUREE, 1);
        const progression = vitesseEnCloche(temps);
        const position = carteTrajet.getPointAtLength(longueur * progression);

        carteTraits.forEach(function(trait) {
            trait.style.strokeDashoffset = String(longueur * (1 - progression));
        });

        cartePoint.setAttribute("transform", "translate(" + position.x + " " + position.y + ")");

        if (temps < 1) {
            requestAnimationFrame(animer);
        } else {
            arriverAuParc();
        }
    }

    requestAnimationFrame(animer);
}

// Arrivée : le message et le bouton apparaissent, le joueur entre quand il veut
function arriverAuParc() {
    carteMessage.classList.add("visible");
    carteBouton.focus();
}

// Clic sur "Entrer dans le parc" : on passe à la scène du parc (js/parc.js)
carteBouton.addEventListener("click", function() {
    carteEcran.classList.remove("visible");
    openParc();
});

function afficherEtapeTrois() {
    const titre = document.getElementById("chapterOneTitle");

    document.getElementById("chapterOne").classList.add("visible");
    titre.focus();
}
