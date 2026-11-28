/* =========================================
   ÉLÉMENTS HTML
========================================= */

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

const typingSpeed = 30;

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

    const currentText = TEXTES.dialogues[currentDialogue].text;

    dialogueText.textContent = currentText;

    hint.textContent = t("indice.continuer");
    nextButton.textContent = t("bouton.suivant");

    if (currentDialogue === TEXTES.dialogues.length - 1) {
        nextButton.textContent = t("bouton.commencer");
        hint.textContent = t("indice.missionCommence");
    }
}

/* =========================================
   AFFICHER UN DIALOGUE
========================================= */

function showDialogue(index) {
    const current = TEXTES.dialogues[index];

    speaker.textContent = current.speaker;

    /*
       Dialogue 3 :
       Le policier glisse à gauche, puis l'avis apparaît.
    */

    if (index === 2) {
        characterStage.classList.add("show-poster");

        // L'avis apparaît quand le policier a fini de glisser
        setTimeout(() => {
            if (currentDialogue === 2) {
                poster.classList.add("visible");
            }
        }, 700);
    }

    /*
       Dialogue 4 :
       Le policier revient au centre,
       l'avis rétrécit et se range sur le côté.
    */

    if (index === 3) {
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

    if (currentDialogue >= TEXTES.dialogues.length) {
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
