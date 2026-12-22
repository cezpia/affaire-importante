/**
 * Hall des salles : portes des salles 1 à 4 et des toilettes. Seule la porte
 * de la salle 3 mène plus loin ; les autres affichent un petit message.
 * Les textes sont dans TEXTES.hall.
 */

import { byId, restartAnimation } from "../core/dom.js";
import { t } from "../core/i18n.js";

const TARGET_ROOM = "3";

/**
 * @param {object} options
 * @param {() => void} options.onEnterRoom Appelé au clic sur la porte de la salle 3.
 */
export function createHallScene({ onEnterRoom }) {
    const screen = byId("hallScreen");
    const message = byId("hallMessage");

    screen.querySelectorAll(".hall-door").forEach(function(door) {
        door.addEventListener("click", function() {
            if (door.dataset.room === TARGET_ROOM) {
                onEnterRoom();
                return;
            }

            message.textContent = t(door.dataset.room === "toilets" ? "hall.pasLesToilettes" : "hall.mauvaiseSalle");
            restartAnimation(message, "is-new");
        });
    });

    function open() {
        message.textContent = t("hall.consigne");
        screen.classList.add("visible");
    }

    function close() {
        screen.classList.remove("visible");
    }

    return { open, close };
}
