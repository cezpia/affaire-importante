/* =========================================
   PARC : discussion avec Frédéric le pigeon
   Même style que l'intro : boîte de dialogue, texte
   écrit lettre par lettre, clic pour continuer.
   Les textes sont dans js/textes.js (TEXTES.parc).
========================================= */

// Répliques jouées dans l'ordre : la suite dépend des choix (voir parcChoisir)
let parcLignes = [];

const PARC_VITESSE = 18 / 0.7;          // ms entre deux lettres : 0,7 × la vitesse de l'intro (18 ms)
const PARC_DUREE_DEPLACEMENT = 1050;    // ms : durée du glissement du pigeon (voir css .park-pigeon)

const parcEcran = document.getElementById("parcScreen");
const parcBoite = document.getElementById("parcDialogue");
const parcTexte = document.getElementById("parcText");
const parcIndice = document.getElementById("parcHint");
const parcBouton = document.getElementById("parcNext");
const parcLocuteur = parcBoite.querySelector(".speaker");
const parcPigeon = document.querySelector(".park-pigeon");
const parcPigeonImage = parcPigeon.querySelector("img");
const parcChoix = document.getElementById("parcChoix");

let parcNumero = 0;
let parcEcritLettreParLettre = false;   // le texte est en train de s'écrire
let parcMinuterie = null;
let parcChoixEnAttente = false;         // le joueur doit choisir une réponse
let parcDeplacement = false;            // le pigeon est en train de glisser
let parcMinuterieDeplacement = null;
let parcTermine = false;

function openParc() {
    parcEcran.classList.add("visible");

    // Remise à zéro du pigeon (sans animation) : petit, à droite, image de Frédéric
    parcPigeon.classList.add("sans-transition");
    parcPigeon.classList.remove("parti");
    parcPigeon.style.removeProperty("--ratio");
    parcPigeon.style.removeProperty("--hauteur-max");
    parcPigeon.classList.add("petit");   // premier dialogue : Frédéric est petit
    parcPigeonImage.src = "images/pigeon1.png";
    void parcPigeon.offsetWidth;
    parcPigeon.classList.remove("sans-transition");

    parcAjusterVent();
    parcCreerFeuilles();
    parcDerniereImage = null;
    requestAnimationFrame(parcAnimerFeuilles);

    parcLignes = [
        { texte: TEXTES.parc.debut },
        { texte: TEXTES.parc.presentation, choix: "branche" }
    ];
    parcChoixEnAttente = false;
    parcDeplacement = false;
    parcTermine = false;

    parcAfficher(0);
}

/* =========================================
   VENT : durée des traits selon la largeur du parc
   Sur grand écran (≈ 1333 de large) : traits 6 s.
   Sur téléphone (≈ 412 de large) : traits ≈ 3,2 s.
   Les feuilles ont une vitesse 2D constante (voir plus bas).
========================================= */

// Vitesse des feuilles, en pixels par seconde (calculée selon la largeur)
let parcVitesseFeuilles = 0;

function parcAjusterVent() {
    const largeur = parcEcran.clientWidth;

    // Parc caché (largeur nulle) : on recalculera à l'affichage
    if (!largeur) {
        return;
    }

    const dureeTrait = 1.9 + 0.00315 * largeur;     // secondes
    const dureeFeuille = 2.93 + 0.0038 * largeur;   // secondes

    parcEcran.style.setProperty("--duree-trait", dureeTrait.toFixed(2) + "s");

    // Une feuille traverse le parc (de -5 % à 105 %) en dureeFeuille secondes
    parcVitesseFeuilles = (largeur * 1.1) / dureeFeuille;
}

if ("ResizeObserver" in window) {
    new ResizeObserver(parcAjusterVent).observe(parcEcran);
} else {
    window.addEventListener("resize", parcAjusterVent);
}

/* =========================================
   FEUILLES : trajectoire sinusoïdale, vitesse 2D constante
   Chaque feuille suit sa propre sinusoïde : y = A·sin(2πx/λ + φ).
   Sa vitesse le long de la courbe reste constante : là où la
   courbe monte ou descend fort, la feuille avance un peu moins
   vite horizontalement, pour que la vitesse réelle ne change pas.
   Les positions sont en fractions du parc (0 à 1), donc elles
   restent justes quand on redimensionne l'écran.
========================================= */

const PARC_FEUILLES = [];
const PARC_AMPLITUDE = 0.035;   // amplitude de la sinusoïde, en fraction de la largeur

let parcDerniereImage = null;

// Nombre aléatoire entre min et max
function parcAlea(min, max) {
    return min + Math.random() * (max - min);
}

function parcCreerFeuilles() {
    PARC_FEUILLES.length = 0;

    const elements = parcEcran.querySelectorAll(".park-leaf");
    const nombre = elements.length;

    elements.forEach(function(element, k) {
        PARC_FEUILLES.push({
            el: element,
            x: -0.05 + k * (1.1 / nombre),   // répartition régulière dans le temps
            hauteur: parcAlea(0.2, 0.8),     // ligne moyenne de la sinusoïde (fraction de la hauteur)
            longueur: parcAlea(0.35, 0.6),   // longueur d'onde (fraction de la largeur) : propre à chaque feuille
            phase: parcAlea(0, 2 * Math.PI), // décalage de la sinusoïde : propre à chaque feuille
            angle: parcAlea(0, 360),
            rotation: (Math.random() < 0.5 ? -1 : 1) * parcAlea(120, 240)   // degrés/s
        });
    });
}

// Remet une feuille à gauche, avec une autre sinusoïde
function parcRecommencerFeuille(f) {
    f.x = -0.05;
    f.hauteur = parcAlea(0.2, 0.8);
    f.longueur = parcAlea(0.35, 0.6);
    f.phase = parcAlea(0, 2 * Math.PI);
}

function parcAnimerFeuilles(horodatage) {
    if (!parcEcran.classList.contains("visible")) {
        parcDerniereImage = null;
        return;
    }

    if (parcDerniereImage === null) {
        parcDerniereImage = horodatage;
    }

    // Temps écoulé depuis la dernière image (plafonné, pour éviter les sauts)
    const dt = Math.min((horodatage - parcDerniereImage) / 1000, 0.05);
    parcDerniereImage = horodatage;

    const largeur = parcEcran.clientWidth;
    const hauteur = parcEcran.clientHeight;

    if (largeur && hauteur) {
        const amplitude = PARC_AMPLITUDE * largeur;   // en pixels

        PARC_FEUILLES.forEach(function(f) {
            const longueurOnde = f.longueur * largeur;             // en pixels
            const angleOnde = 2 * Math.PI * (f.x * largeur) / longueurOnde + f.phase;

            // Pente de la sinusoïde à cet endroit (dY/dX)
            const pente = amplitude * (2 * Math.PI / longueurOnde) * Math.cos(angleOnde);

            // Vitesse horizontale réduite là où la courbe est raide :
            // la vitesse le long de la courbe reste égale à parcVitesseFeuilles
            const vitesseX = parcVitesseFeuilles / Math.sqrt(1 + pente * pente);

            f.x += vitesseX * dt / largeur;
            f.angle += f.rotation * dt;

            // Feuille sortie du parc : elle revient à gauche
            if (f.x > 1.05) {
                parcRecommencerFeuille(f);
            }

            const xPixels = f.x * largeur;
            const angleNouveau = 2 * Math.PI * xPixels / longueurOnde + f.phase;
            const yPixels = f.hauteur * hauteur + amplitude * Math.sin(angleNouveau);

            // Fondu en entrée et en sortie
            const avancement = (f.x + 0.05) / 1.1;
            const opacite = Math.max(0, Math.min(1, avancement / 0.1, (1 - avancement) / 0.1));

            f.el.style.left = xPixels + "px";
            f.el.style.top = yPixels + "px";
            f.el.style.opacity = opacite;
            f.el.style.transform = "rotate(" + f.angle + "deg)";
        });
    }

    requestAnimationFrame(parcAnimerFeuilles);
}

/* =========================================
   PIGEON : sortie à droite, retour du chef
   Le pigeon glisse (transition CSS sur left).
========================================= */

// Frédéric s'en va vers la droite
function parcFaireSortir() {
    parcPigeon.classList.add("parti");
}

// Adapte la taille du pigeon à la forme de l'image affichée
function parcMajRatio() {
    if (parcPigeonImage.naturalWidth) {
        const ratio = parcPigeonImage.naturalHeight / parcPigeonImage.naturalWidth;
        parcPigeon.style.setProperty("--ratio", ratio.toFixed(3));
    }
}

parcPigeonImage.addEventListener("load", parcMajRatio);

// Le chef arrive de la droite, à la place de Frédéric
function parcFaireEntrer(image) {
    // Charge d'abord l'image, pour connaître sa forme (et donc sa taille) avant de la placer
    const chargement = new Image();

    chargement.onload = function() {
        parcPigeonImage.src = image;
        parcPigeon.style.setProperty("--ratio", (chargement.naturalHeight / chargement.naturalWidth).toFixed(3));
        // Le boss peut être plus grand que Frédéric (60 % de la hauteur du parc, au plus)
        parcPigeon.style.setProperty("--hauteur-max", "60cqh");

        // Placé hors écran directement à sa bonne taille, sans animation...
        parcPigeon.classList.add("sans-transition", "parti");
        void parcPigeon.offsetWidth;

        // ...puis il revient en glissant, sans changer de taille
        parcPigeon.classList.remove("sans-transition", "parti");
    };

    chargement.src = image;
}

// Lance un mouvement du pigeon : le texte ne l'attend pas
function parcLancerDeplacement(mouvement) {
    parcTerminerDeplacement();

    parcDeplacement = true;
    mouvement();

    parcMinuterieDeplacement = setTimeout(function() {
        parcDeplacement = false;
    }, PARC_DUREE_DEPLACEMENT);
}

// Si on passe pendant un mouvement, il se termine tout de suite (comme les animations de l'intro)
function parcTerminerDeplacement() {
    if (!parcDeplacement) {
        return;
    }

    clearTimeout(parcMinuterieDeplacement);
    parcDeplacement = false;

    parcPigeon.classList.add("sans-transition");
    void parcPigeon.offsetWidth;
    parcPigeon.classList.remove("sans-transition");
}

/* =========================================
   DIALOGUE
========================================= */

function parcAfficher(numero) {
    parcNumero = numero;

    const ligne = parcLignes[numero];

    parcChoix.hidden = true;

    // À partir du 2e dialogue, Frédéric reprend sa place normale
    parcPigeon.classList.toggle("petit", numero === 0);

    // Le mouvement du pigeon se lance en même temps que le texte (comme l'intro)
    if (ligne.sortie) {
        parcLancerDeplacement(parcFaireSortir);
    } else if (ligne.entree) {
        parcLancerDeplacement(function() {
            parcFaireEntrer(ligne.image);
        });
    }

    parcAfficherTexte(ligne);
}

// Nom affiché et texte écrit lettre par lettre
function parcAfficherTexte(ligne) {
    parcLocuteur.textContent = ligne.locuteur || t("parc.locuteur");
    parcEcrire(ligne.texte);
}

// Écrit le texte lettre par lettre
function parcEcrire(texte) {
    clearTimeout(parcMinuterie);

    let position = 0;

    parcTexte.textContent = "";
    parcEcritLettreParLettre = true;

    parcIndice.textContent = t("indice.terminerTexte");
    parcBouton.hidden = false;
    parcBouton.textContent = t("bouton.terminer");

    function lettre() {
        if (!parcEcritLettreParLettre) {
            return;
        }

        if (position < texte.length) {
            parcTexte.textContent += texte.charAt(position);
            position++;
            parcMinuterie = setTimeout(lettre, PARC_VITESSE);
        } else {
            parcFinirEcriture();
        }
    }

    lettre();
}

// Affiche tout le texte d'un coup
function parcFinirEcriture() {
    clearTimeout(parcMinuterie);

    parcEcritLettreParLettre = false;

    const ligne = parcLignes[parcNumero];
    parcTexte.textContent = ligne.texte;

    // Ligne suivie d'un choix : on affiche les réponses, la suite attend le choix
    if (ligne.choix) {
        parcAfficherChoix(ligne.choix);
        return;
    }

    const derniere = parcNumero === parcLignes.length - 1;

    parcIndice.textContent = t("indice.continuer");
    parcBouton.textContent = derniere ? t("parc.boutonFin") : t("bouton.suivant");
}

// Réponses possibles pour un choix donné
function parcReponsesPour(cle) {
    if (cle === "chef") {
        return [{ cle: "chef", libelle: t("parc.choixChef") }];
    }

    return [
        { cle: "slay", libelle: t("parc.choix.slay") },
        { cle: "affreux", libelle: t("parc.choix.affreux") }
    ];
}

// Crée les boutons de réponse au-dessus de la boîte
function parcAfficherChoix(cle) {
    parcChoixEnAttente = true;

    parcChoix.textContent = "";

    parcReponsesPour(cle).forEach(function(reponse) {
        const bouton = document.createElement("button");

        bouton.type = "button";
        bouton.className = "parc-choix-btn";
        bouton.textContent = reponse.libelle;

        bouton.addEventListener("click", function(event) {
            event.stopPropagation();
            parcChoisir(reponse.cle);
        });

        parcChoix.appendChild(bouton);
    });

    parcChoix.hidden = false;
    parcIndice.textContent = t("parc.indiceChoix");
    parcBouton.hidden = true;
}

function parcSuivant() {
    if (parcTermine) {
        return;
    }

    // Le joueur doit d'abord choisir une réponse (le pigeon, lui, ne bloque pas)
    if (parcChoixEnAttente) {
        return;
    }

    // Le texte s'écrit encore : on le révèle entièrement
    if (parcEcritLettreParLettre) {
        parcFinirEcriture();
        return;
    }

    if (parcNumero >= parcLignes.length - 1) {
        parcTerminer();
        return;
    }

    // Passer : un mouvement encore en cours se termine tout de suite
    parcTerminerDeplacement();
    parcAfficher(parcNumero + 1);
}

// Le joueur clique sur une réponse : la suite du dialogue dépend de ce choix
function parcChoisir(cle) {
    if (!parcChoixEnAttente) {
        return;
    }

    parcChoixEnAttente = false;
    parcChoix.hidden = true;

    let suite;

    if (cle === "chef") {
        // Frédéric répond, s'en va, puis le chef revient
        // Frédéric s'en va pendant son "..." ; le boss arrive pendant sa réplique
        suite = [
            { texte: t("parc.reponseChef") },
            { texte: t("parc.attente"), sortie: true },
            {
                texte: t("parc.boss.texte"),
                locuteur: t("parc.boss.nom"),
                image: t("parc.boss.image"),
                entree: true
            }
        ];
    } else {
        // Les deux répliques de la branche ; la dernière demande le choix du chef
        const repliques = TEXTES.parc.suites[cle];

        suite = repliques.map(function(texte, i) {
            const derniere = i === repliques.length - 1;
            return { texte: texte, choix: derniere ? "chef" : null };
        });
    }

    parcLignes = parcLignes.concat(suite);
    parcSuivant();
}

// Fin de la discussion : on passe à l'étape 3 (js/carte.js)
function parcTerminer() {
    parcTermine = true;
    clearTimeout(parcMinuterie);

    parcEcran.classList.remove("visible");
    afficherEtapeTrois();
}

parcBoite.addEventListener("click", parcSuivant);

parcBoite.addEventListener("keydown", function(event) {
    if (event.target !== parcBoite) {
        return;
    }

    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        parcSuivant();
    }
});
