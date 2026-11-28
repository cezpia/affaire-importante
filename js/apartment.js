/* =========================================
   PARTIE 1 : APPARTEMENT
========================================= */

const apartment = document.getElementById("apartment");
const lampButton = apartment.querySelector('[data-item="lamp"]');

const popup = document.getElementById("popup");
const popupBox = document.getElementById("popupBox");
const popupTitle = document.getElementById("popupTitle");
const popupText = document.getElementById("popupText");
const postit = document.getElementById("postit");
const paperNote = document.getElementById("paperNote");
const pcForm = document.getElementById("pcForm");
const pcInput = document.getElementById("pcInput");
const pcError = document.getElementById("pcError");
const popupOk = document.getElementById("popupOk");
const popupClose = document.getElementById("popupClose");

// Quel objet affiche quelle blague (les textes sont dans js/textes.js)
const blagueParObjet = {
    plant: "plante"
};

/* =========================================
   OUVERTURE DE LA SCÈNE
========================================= */

function openApartment() {
    apartment.classList.add("visible");
    setLights(false); // la pièce commence dans le noir
    updateRoomUnit();
}

/* =========================================
   TAILLE DE LA PIÈCE
   --u = 1 % de la largeur du cadre, en pixels.
   Tous les objets sont dimensionnés avec --u,
   donc ils gardent leurs proportions sur tous les écrans.
========================================= */

const aptStage = document.getElementById("aptStage");

function updateRoomUnit() {
    const width = aptStage.clientWidth;

    // Ne rien faire tant que la pièce est cachée (largeur nulle)
    if (width > 0) {
        aptStage.style.setProperty("--u", (width / 100) + "px");
    }
}

if ("ResizeObserver" in window) {
    new ResizeObserver(updateRoomUnit).observe(aptStage);
} else {
    window.addEventListener("resize", updateRoomUnit);
}

/* Partie 2 : le PC s'ouvre après le bon mot de passe (js/pc.js) */

function showStepTwo() {
    closePopup();

    apartment.classList.remove("visible");
    openLoading();
}

/* =========================================
   POPUP
   mode : "pc" | "note" | "text"
========================================= */

function openPopup(mode, title, text, note) {
    popupBox.classList.remove("shake");

    popupTitle.textContent = title;
    popupText.textContent = text || "";
    paperNote.textContent = note || "";

    // "paper" : feuille blanche (étagère) ; "crumpled" : papier chiffonné (canapé)
    const isPaper = mode === "paper" || mode === "crumpled";

    paperNote.classList.toggle("crumpled", mode === "crumpled");

    popupText.hidden = mode !== "text" && !isPaper;
    paperNote.hidden = !isPaper;
    postit.hidden = mode !== "note";
    pcForm.hidden = mode !== "pc";
    popupOk.hidden = mode === "pc";

    pcError.hidden = true;
    pcInput.value = "";

    popup.hidden = false;

    if (mode === "pc") {
        pcInput.focus();
    } else {
        popupOk.focus();
    }
}

function closePopup() {
    popup.hidden = true;
}

/* =========================================
   LAMPE
========================================= */

// Allume ou éteint la pièce (on = lumière allumée)
function setLights(on) {
    apartment.classList.toggle("lights-off", !on);

    lampButton.setAttribute(
        "aria-label",
        on ? t("aria.lampeAllumee") : t("aria.lampeEteinte")
    );
}

function toggleLights() {
    setLights(apartment.classList.contains("lights-off"));
}

// Dans le noir, chaque meuble a son propre message (le PC n'en a pas)
const messagesSombres = {
    sofa: { titre: "popups.canape.titre", texte: "obscurite.canape" },
    plant: { titre: "blagues.plante.titre", texte: "obscurite.plante" },
    shelf: { titre: "popups.etagere.titre", texte: "obscurite.etagere" },
    fridge: { titre: "popups.frigo.titre", texte: "obscurite.frigo" }
};

/* =========================================
   OBJETS CLIQUABLES
========================================= */

apartment.querySelectorAll(".apt-item").forEach(function(button) {
    button.addEventListener("click", function() {
        const item = button.dataset.item;

        if (item === "lamp") {
            toggleLights();
            return;
        }

        // Lumière éteinte : message du meuble (sauf pour le PC)
        const sombre = messagesSombres[item];

        if (sombre && apartment.classList.contains("lights-off")) {
            openPopup("text", t(sombre.titre), t(sombre.texte));
            return;
        }

        if (item === "pc") {
            openPopup(
                "pc",
                t("popups.ordinateur.titre"),
                t("popups.ordinateur.consigne")
            );
            return;
        }

        if (item === "fridge") {
            openPopup("note", t("popups.frigo.titre"), "");
            return;
        }

        if (item === "sofa") {
            openPopup(
                "crumpled",
                t("popups.canape.titre"),
                t("popups.canape.intro"),
                t("popups.canape.note")
            );
            return;
        }

        if (item === "shelf") {
            openPopup(
                "paper",
                t("popups.etagere.titre"),
                t("popups.etagere.intro"),
                t("popups.etagere.note")
            );
            return;
        }

        const joke = TEXTES.blagues[blagueParObjet[item]];

        if (joke) {
            openPopup("text", joke.titre, joke.texte);
        }
    });
});

/* =========================================
   MOT DE PASSE DU PC
========================================= */

pcForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const value = pcInput.value.trim().toLowerCase();

    if (value === MOT_DE_PASSE_PC) {
        showStepTwo();
        return;
    }

    // Mauvais mot de passe : message et secousse
    pcError.hidden = false;

    popupBox.classList.remove("shake");
    void popupBox.offsetWidth; // relance l'animation
    popupBox.classList.add("shake");

    pcInput.select();
});

/* =========================================
   FERMETURE DU POPUP
========================================= */

popupClose.addEventListener("click", closePopup);
popupOk.addEventListener("click", closePopup);

popup.addEventListener("click", function(event) {
    if (event.target === popup) {
        closePopup();
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && !popup.hidden) {
        closePopup();
    }
});
