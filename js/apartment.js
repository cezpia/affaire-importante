/* =========================================
   PARTIE 1 : APPARTEMENT
========================================= */

// Mot de passe du PC (indiqué sur le post-it du frigo)
const PC_PASSWORD = "croquette";

const apartment = document.getElementById("apartment");
const lampButton = apartment.querySelector('[data-item="lamp"]');

const popup = document.getElementById("popup");
const popupBox = document.getElementById("popupBox");
const popupTitle = document.getElementById("popupTitle");
const popupText = document.getElementById("popupText");
const postit = document.getElementById("postit");
const pcForm = document.getElementById("pcForm");
const pcInput = document.getElementById("pcInput");
const pcError = document.getElementById("pcError");
const popupOk = document.getElementById("popupOk");
const popupClose = document.getElementById("popupClose");

const stepTwoScreen = document.getElementById("chapterOne");

/* Blagues affichées par le canapé, la plante et l'étagère */

const jokes = {
    sofa: {
        title: "Canapé moelleux",
        text: "Tu t'y enfonces. Tu y restes une heure. Le suspect est peut-être un meuble, mais il est très bien installé."
    },
    plant: {
        title: "Plante verte",
        text: "Elle ne dit rien. Elle a pourtant la tête de quelqu'un qui en sait long. Une plante très discrète."
    },
    shelf: {
        title: "Étagère",
        text: "Des livres sur les chats, et un trou dans la rangée : « Comment disparaître en trois étapes » a été emprunté. Par qui ? Mystère."
    }
};

/* =========================================
   OUVERTURE DE LA SCÈNE
========================================= */

function openApartment() {
    apartment.classList.add("visible");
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

/* Étape 2 : placeholder, affiché après le bon mot de passe */

function showStepTwo() {
    closePopup();

    apartment.classList.remove("visible");
    stepTwoScreen.classList.add("visible");

    document.getElementById("chapterOneTitle").focus();
}

/* =========================================
   POPUP
   mode : "pc" | "note" | "text"
========================================= */

function openPopup(mode, title, text) {
    popupBox.classList.remove("shake");

    popupTitle.textContent = title;
    popupText.textContent = text || "";

    popupText.hidden = mode !== "text";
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

function toggleLights() {
    apartment.classList.toggle("lights-off");

    const off = apartment.classList.contains("lights-off");

    lampButton.setAttribute(
        "aria-label",
        off
            ? "Lampe : éteinte, cliquer pour allumer"
            : "Lampe : allumée, cliquer pour éteindre"
    );
}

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

        if (item === "pc") {
            openPopup(
                "pc",
                "Ordinateur verrouillé",
                "Entre le mot de passe pour accéder au PC."
            );
            return;
        }

        if (item === "fridge") {
            openPopup("note", "Frigo", "");
            return;
        }

        const joke = jokes[item];

        if (joke) {
            openPopup("text", joke.title, joke.text);
        }
    });
});

/* =========================================
   MOT DE PASSE DU PC
========================================= */

pcForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const value = pcInput.value.trim().toLowerCase();

    if (value === PC_PASSWORD) {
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
