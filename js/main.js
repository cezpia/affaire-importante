/* =========================================
   ÉLÉMENTS HTML
========================================= */

// Tous les dialogues, dans l'ordre : avant, puis affichage, puis après (js/textes.js)
const DIALOGUES = TEXTES.dialogues.avant.concat(
    TEXTES.dialogues.affichage,
    TEXTES.dialogues.apres
);

// Premier dialogue où l'avis apparaît, et premier où il se réduit
const DEBUT_AFFICHAGE = TEXTES.dialogues.avant.length;
const DEBUT_APRES = DEBUT_AFFICHAGE + TEXTES.dialogues.affichage.length;

const dialogueText = document.getElementById("dialogueText");
const speaker = document.getElementById("speaker");

const dialogue = document.getElementById("dialogue");
const nextButton = document.getElementById("nextButton");
const hint = document.getElementById("hint");

const characterStage = document.getElementById("characterStage");
const character = document.getElementById("character");

const poster = document.getElementById("poster");

const chapterOne = document.getElementById("chapterOne");
const chapterLabel = document.getElementById("chapterLabel");

/* =========================================
   ÉTAT DU JEU
========================================= */

let currentDialogue = 0;
let characterIndex = 0;

let isTyping = false;
let gameFinished = false;

let typingTimer = null;

const typingSpeed = 18;

/* =========================================
   ÉCRITURE CARACTÈRE PAR CARACTÈRE
========================================= */

function typeText(text) {
    clearTimeout(typingTimer);

    dialogueText.textContent = "";
    characterIndex = 0;

    isTyping = true;

    hint.textContent = t("indice.terminerTexte");
    nextButton.textContent = t("bouton.terminer");

    function writeCharacter() {
        if (!isTyping) {
            return;
        }

        if (characterIndex < text.length) {
            dialogueText.textContent += text.charAt(characterIndex);

            characterIndex++;

            typingTimer = setTimeout(
                writeCharacter,
                typingSpeed
            );
        } else {
            finishTyping();
        }
    }

    writeCharacter();
}

/* =========================================
   TERMINER L'ÉCRITURE
========================================= */

function finishTyping() {
    clearTimeout(typingTimer);

    isTyping = false;

    const currentText = DIALOGUES[currentDialogue].text;

    dialogueText.textContent = currentText;

    hint.textContent = t("indice.continuer");
    nextButton.textContent = t("bouton.suivant");

    if (currentDialogue === DIALOGUES.length - 1) {
        nextButton.textContent = t("bouton.commencer");
        hint.textContent = t("indice.missionCommence");
    }
}

/* =========================================
   AFFICHER UN DIALOGUE
========================================= */

function showDialogue(index) {
    const current = DIALOGUES[index];

    speaker.textContent = current.speaker;

    /*
       Début de la phase "affichage" :
       Le policier glisse à gauche, puis l'avis apparaît.
    */

    if (index === DEBUT_AFFICHAGE) {
        characterStage.classList.add("show-poster");

        // L'avis apparaît quand le policier a fini de glisser
        setTimeout(() => {
            if (currentDialogue === DEBUT_AFFICHAGE) {
                poster.classList.add("visible");
            }
        }, 700);
    }

    /*
       Début de la phase "après" :
       Le policier revient au centre,
       l'avis rétrécit et se range sur le côté.
    */

    if (index === DEBUT_APRES) {
        characterStage.classList.remove("show-poster");
        characterStage.classList.add("poster-small");
    }

    typeText(current.text);
}

/* =========================================
   PARTIE 1
========================================= */

function startChapterOne() {
    gameFinished = true;

    clearTimeout(typingTimer);

    dialogue.style.display = "none";
    characterStage.style.display = "none";

    // Retire tout le décor de l'intro (voir css : .scene.chapter-mode)
    document.getElementById("scene").classList.add("chapter-mode");

    chapterLabel.innerHTML = t("chapitres.partie1");

    // Écran de transition avant l'appartement
    openTransition();
}

/* =========================================
   TRANSITION : intro -> appartement
========================================= */

const transitionScreen = document.getElementById("transition");
const transitionButton = document.getElementById("transitionBtn");

function openTransition() {
    transitionScreen.classList.add("visible");
    transitionButton.focus();
}

transitionButton.addEventListener("click", function() {
    transitionScreen.classList.remove("visible");

    // La scène de l'appartement (définie dans apartment.js)
    openApartment();
});

/* =========================================
   ACTION PRINCIPALE
========================================= */

function nextDialogue() {
    if (gameFinished) {
        return;
    }

    // Si le texte s'écrit, on le révèle entièrement
    if (isTyping) {
        finishTyping();
        return;
    }

    currentDialogue++;

    if (currentDialogue >= DIALOGUES.length) {
        startChapterOne();
        return;
    }

    showDialogue(currentDialogue);
}

/* =========================================
   ZONE DE DIALOGUE ENTIÈRE CLIQUABLE
========================================= */

dialogue.addEventListener("click", function() {
    /*
       Le bouton est dans la boîte :
       son clic remonte naturellement ici.
       On n'ajoute donc pas de deuxième action
       sur le bouton.
    */

    nextDialogue();
});

/* =========================================
   CLAVIER
========================================= */

dialogue.addEventListener("keydown", function(event) {
    if (gameFinished) {
        return;
    }

    // La touche est gérée uniquement si la zone
    // de dialogue elle-même possède le focus.
    if (event.target !== dialogue) {
        return;
    }

    if (
        event.key === "Enter" ||
        event.key === " "
    ) {
        event.preventDefault();
        nextDialogue();
    }
});

/* =========================================
   INITIALISATION
========================================= */

showDialogue(0);

/* =========================================
   ÉCHELLE DU JEU
   Sur grand écran, tout le jeu (textes, formes, fenêtres) est
   agrandi via zoom, jusqu'à 2,2x. Sur petit écran, taille normale.
   Le cadre garde la taille de la fenêtre une fois agrandi.
========================================= */

function appliquerEchelle() {
    const game = document.querySelector(".game");
    const k = Math.min(window.innerWidth / 1200, window.innerHeight / 750);
    const echelle = Math.min(2.2, Math.max(1, k));

    if (echelle === 1) {
        // Petit écran : on laisse le CSS gérer la taille
        game.style.zoom = "";
        game.style.width = "";
        game.style.height = "";
        return;
    }

    game.style.zoom = echelle;
    game.style.width = (window.innerWidth / echelle) + "px";
    game.style.height = (window.innerHeight / echelle) + "px";
}

window.addEventListener("resize", appliquerEchelle);
appliquerEchelle();

// Le jeu est caché par le CSS (.game) jusqu'ici : on l'affiche une fois
// l'échelle appliquée et les polices prêtes, pour éviter tout sursaut au chargement.
function afficherLeJeu() {
    requestAnimationFrame(function() {
        document.querySelector(".game").classList.add("pret");
    });
}

if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(afficherLeJeu);
} else {
    afficherLeJeu();
}

/* =========================================
   NEIGE DE L'INTRO
   Des flocons tombent dans la fenêtre.
   Ils sont créés au chargement, à des moments
   et des positions différents pour un effet naturel.
========================================= */

// Crée les flocons dans chaque zone .snow (intro et fenêtre de l'appartement)
document.querySelectorAll(".snow").forEach(creerFlocons);

function creerFlocons(conteneur) {
    // Nombre de flocons : data-flocons="..." sur la zone, 70 par défaut
    const nombre = Number(conteneur.dataset.flocons) || 70;

    for (let i = 0; i < nombre; i++) {
        const gros = Math.random() < 0.3; // 30 % de gros flocons, le reste plus petits
        const flocon = document.createElement("div");
        const dessin = document.createElement("div");

        flocon.className = "flocon flocon-etoile";
        dessin.className = "flocon-dessin";
        flocon.appendChild(dessin);

        const taille = gros ? 14 + Math.random() * 10 : 7 + Math.random() * 5;

        flocon.style.setProperty("--x", (Math.random() * 100).toFixed(1) + "%");
        flocon.style.setProperty("--taille", taille.toFixed(1) + "px");
        flocon.style.setProperty("--opacite", (0.55 + Math.random() * 0.45).toFixed(2));
        flocon.style.setProperty("--duree", (7 + Math.random() * 8).toFixed(2) + "s");
        flocon.style.setProperty("--retard", (-Math.random() * 15).toFixed(2) + "s");
        flocon.style.setProperty("--balance", (2 + Math.random() * 2.5).toFixed(2) + "s");

        conteneur.appendChild(flocon);
    }
}

/* =========================================
   COMMANDE DE DÉVELOPPEMENT
   Dans la console (F12) :
     go_directly_to("city")  -> la carte du trajet (juste après "Y ALLER")
     go_directly_to("parc")  -> la scène du parc avec Frédéric
========================================= */

window.go_directly_to = function(lieu) {
    if (lieu !== "city" && lieu !== "parc") {
        console.warn('go_directly_to : lieu inconnu "' + lieu + '". Essayez "city" ou "parc".');
        return;
    }

    gameFinished = true;
    clearTimeout(typingTimer);

    // Retire l'intro, l'appartement, l'écran de transition, le chargement, le PC et les scènes suivantes
    dialogue.style.display = "none";
    characterStage.style.display = "none";
    document.getElementById("scene").classList.add("chapter-mode");

    transitionScreen.classList.remove("visible");
    apartment.classList.remove("visible");
    document.getElementById("loading").hidden = true;
    pcOs.hidden = true;
    document.getElementById("mapScreen").classList.remove("visible");
    document.getElementById("parcScreen").classList.remove("visible");
    chapterOne.classList.remove("visible");

    if (lieu === "city") {
        openMap();
    } else {
        openParc();
    }
};
