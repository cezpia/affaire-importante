/**
 * Partie 1 : l'appartement de Lilith.
 *
 * La pièce démarre dans le noir. Chaque meuble est un bouton `.apt-item`
 * (attribut data-item) qui ouvre une popup ; allumer la lampe révèle les
 * indices qui donnent le mot de passe du PC.
 */

import { byId, flushStyles } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { MOTS_DE_PASSE } from "../data/textes.js";

// Sur écran tactile, petit délai avant d'ouvrir la popup pour laisser voir
// le surlignage du meuble (à la souris, le survol est déjà visible).
const TOUCH_OPEN_DELAY_MS = 300;

/**
 * Modes d'affichage de la popup.
 *   pc       : formulaire de mot de passe
 *   note     : post-it (frigo)
 *   paper    : feuille blanche (étagère)
 *   crumpled : papier chiffonné (canapé)
 *   text     : simple texte
 */
const PopupMode = Object.freeze({
    PC: "pc",
    NOTE: "note",
    PAPER: "paper",
    CRUMPLED: "crumpled",
    TEXT: "text"
});

// Message de chaque meuble quand la lumière est éteinte (le PC et la fenêtre
// n'en ont pas : ils affichent le même texte allumé ou éteint).
const DARK_MESSAGES = {
    sofa: { title: "popups.canape.titre", text: "obscurite.canape" },
    tree: { title: "blagues.sapin.titre", text: "obscurite.sapin" },
    frame: { title: "popups.tableau.titre", text: "obscurite.tableau" },
    shelf: { title: "popups.etagere.titre", text: "obscurite.etagere" },
    fridge: { title: "popups.frigo.titre", text: "obscurite.frigo" }
};

/**
 * @param {object} options
 * @param {() => void} options.onUnlock Appelé quand le bon mot de passe est saisi.
 */
export function createApartmentScene({ onUnlock }) {
    const apartment = byId("apartment");
    const stage = byId("aptStage");
    const lampButton = apartment.querySelector('[data-item="lamp"]');

    const popup = byId("popup");
    const popupBox = byId("popupBox");
    const popupTitle = byId("popupTitle");
    const popupText = byId("popupText");
    const postit = byId("postit");
    const paperNote = byId("paperNote");
    const pcForm = byId("pcForm");
    const pcInput = byId("pcInput");
    const pcError = byId("pcError");
    const popupOk = byId("popupOk");
    const popupClose = byId("popupClose");

    // Meuble cliqué : la popup part de sa position et grossit
    let originButton = null;
    let openTimer = null;

    const canOpenImmediately = window.matchMedia("(hover: hover)").matches;
    const openDelay = canOpenImmediately ? 0 : TOUCH_OPEN_DELAY_MS;

    /* ---------- Taille de la pièce ----------
       --u = 1 % de la largeur du cadre, en pixels. Tous les objets sont
       dimensionnés avec --u : ils gardent leurs proportions sur tous les écrans. */

    function updateRoomUnit() {
        const width = stage.clientWidth;

        // Rien à faire tant que la pièce est cachée (largeur nulle)
        if (width > 0) {
            stage.style.setProperty("--u", (width / 100) + "px");
        }
    }

    new ResizeObserver(updateRoomUnit).observe(stage);

    /* ---------- Popup ---------- */

    // Place la popup au-dessus du meuble cliqué, puis relance l'animation
    function animateAppearance() {
        if (!originButton) {
            return;
        }

        popupBox.classList.remove("appear");

        const furniture = originButton.getBoundingClientRect();
        const box = popupBox.getBoundingClientRect();

        const dx = (furniture.left + furniture.width / 2) - (box.left + box.width / 2);
        const dy = (furniture.top + furniture.height / 2) - (box.top + box.height / 2);

        popupBox.style.setProperty("--dx", dx + "px");
        popupBox.style.setProperty("--dy", dy + "px");

        flushStyles(popupBox);
        popupBox.classList.add("appear");
    }

    function openPopup(mode, title, text = "", note = "") {
        popupBox.classList.remove("shake");

        popupTitle.textContent = title;
        popupText.textContent = text;
        paperNote.textContent = note;

        const isPaper = mode === PopupMode.PAPER || mode === PopupMode.CRUMPLED;

        paperNote.classList.toggle("crumpled", mode === PopupMode.CRUMPLED);

        popupText.hidden = mode !== PopupMode.TEXT && !isPaper;
        paperNote.hidden = !isPaper;
        postit.hidden = mode !== PopupMode.NOTE;
        pcForm.hidden = mode !== PopupMode.PC;
        popupOk.hidden = mode === PopupMode.PC;

        pcError.hidden = true;
        pcInput.value = "";

        popup.hidden = false;
        animateAppearance();

        if (mode === PopupMode.PC) {
            pcInput.focus();
        } else {
            popupOk.focus();
        }
    }

    function closePopup() {
        popup.hidden = true;
    }

    /* ---------- Lampe ---------- */

    /** Allume (true) ou éteint (false) la pièce. */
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

    /* ---------- Objets cliquables ---------- */

    // Popup de chaque meuble quand la lumière est allumée
    const OBJECT_HANDLERS = {
        pc() {
            openPopup(PopupMode.PC, t("popups.ordinateur.titre"), t("popups.ordinateur.consigne"));
        },
        fridge() {
            openPopup(PopupMode.NOTE, t("popups.frigo.titre"));
        },
        sofa() {
            openPopup(PopupMode.CRUMPLED, t("popups.canape.titre"), t("popups.canape.intro"), t("popups.canape.note"));
        },
        shelf() {
            openPopup(PopupMode.PAPER, t("popups.etagere.titre"), t("popups.etagere.intro"), t("popups.etagere.note"));
        },
        window() {
            openPopup(PopupMode.TEXT, t("popups.fenetre.titre"), t("popups.fenetre.texte"));
        },
        frame() {
            openPopup(PopupMode.TEXT, t("popups.tableau.titre"), t("popups.tableau.texte"));
        },
        tree() {
            openPopup(PopupMode.TEXT, t("blagues.sapin.titre"), t("blagues.sapin.texte"));
        }
    };

    function openObject(item) {
        const dark = DARK_MESSAGES[item];

        if (dark && apartment.classList.contains("lights-off")) {
            openPopup(PopupMode.TEXT, t(dark.title), t(dark.text));
            return;
        }

        const handler = OBJECT_HANDLERS[item];

        if (handler) {
            handler();
        }
    }

    apartment.querySelectorAll(".apt-item").forEach(function(button) {
        button.addEventListener("click", function() {
            const item = button.dataset.item;

            originButton = button;

            // La lampe répond tout de suite
            if (item === "lamp") {
                toggleLights();
                return;
            }

            if (openDelay === 0) {
                openObject(item);
            } else {
                clearTimeout(openTimer);
                openTimer = setTimeout(function() {
                    openObject(item);
                }, openDelay);
            }
        });
    });

    /* ---------- Mot de passe du PC ---------- */

    pcForm.addEventListener("submit", function(event) {
        event.preventDefault();

        if (pcInput.value.trim().toLowerCase() === MOTS_DE_PASSE.pc) {
            onUnlock();
            return;
        }

        // Mauvais mot de passe : message et secousse
        pcError.hidden = false;

        popupBox.classList.remove("shake");
        flushStyles(popupBox);
        popupBox.classList.add("shake");

        pcInput.select();
    });

    /* ---------- Fermeture de la popup ---------- */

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

    return {
        open() {
            apartment.classList.add("visible");
            setLights(false); // la pièce commence dans le noir
            updateRoomUnit();
        },
        close() {
            clearTimeout(openTimer);
            closePopup();
            apartment.classList.remove("visible");
        }
    };
}
