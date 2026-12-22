/**
 * La station de métro abandonnée. Avant le puzzle : on peut regarder un peu
 * partout, seule la porte de service fait avancer (on la force). Après le
 * puzzle : une rame attend à quai, un clic dessus fait embarquer.
 * Le dessin est dans stationArt.js, les textes dans TEXTES.station.
 */

import { byId } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { fitSvg, tween } from "../../core/svgScene.js";
import { doorCenter, drawStation } from "./stationArt.js";

const DOOR_MS = 1500;
const ENTER_MS = 900;
const ARRIVAL_WAIT_MS = 700;   // le temps que la scène apparaisse
const ARRIVAL_MS = 3600;

/**
 * @param {object} options
 * @param {() => void} options.onDoorForced Appelé une fois la porte franchie.
 * @param {() => void} options.onBoard Appelé au clic sur la rame.
 */
export function createStationScene({ onDoorForced, onBoard }) {
    const screen = byId("stationScreen");
    const art = byId("stationArt");
    const caption = byId("stationCaption");
    const popup = byId("stationPopup");

    const state = { arrived: false, open: 0, approach: 0 };
    const scene = fitSvg(screen, art, (width, height) => drawStation(width, height, state));

    let stop = null;
    let busy = false;
    let trainSeen = false;   // l'arrivée de la rame n'est animée qu'une fois

    function say(key) {
        caption.textContent = t("station." + key);
    }

    function showPopup(visible) {
        popup.hidden = !visible;

        if (visible) {
            byId("stationForce").focus();
        }
    }

    function inspect(name) {
        if (busy) {
            return;
        }

        if (name === "train") {
            onBoard();
        } else if (name === "door" && !state.arrived) {
            showPopup(true);
        } else {
            say((state.arrived ? "apres." : "messages.") + name);
        }
    }

    function forceDoor() {
        showPopup(false);
        busy = true;
        say("forcage");
        screen.classList.add("is-forcing");

        stop = tween(DOOR_MS, function(k) {
            // Le premier tiers : la porte résiste ; ensuite elle cède
            const k2 = Math.max(0, (k - 0.35) / 0.65);

            state.open = k2 === 0 ? (Math.sin(k * 70) > 0.6 ? 0.04 : 0) : 1 - Math.pow(1 - k2, 3);
            scene.redraw();
        }, function() {
            const [x, y] = doorCenter(scene.width, 1000);

            screen.classList.remove("is-forcing");
            art.style.transformOrigin = `${x * 100}% ${y * 100}%`;

            // On franchit la porte
            stop = tween(ENTER_MS, function(k) {
                art.style.transform = `scale(${1 + 2.5 * k * k})`;
                screen.style.setProperty("--fade", k);
            }, onDoorForced);
        });
    }

    function playArrival() {
        const total = ARRIVAL_WAIT_MS + ARRIVAL_MS;

        busy = true;
        state.approach = 1;
        say("approche");

        stop = tween(total, function(k) {
            const moving = Math.max(0, (k * total - ARRIVAL_WAIT_MS) / ARRIVAL_MS);

            // La rame freine en arrivant
            state.approach = Math.pow(1 - moving, 2.2);
            screen.classList.toggle("is-rumbling", moving > 0.25 && moving < 0.8);
            scene.redraw();
        }, function() {
            busy = false;
            trainSeen = true;
            state.approach = 0;
            say("apres.arrivee");
            scene.redraw();
        });
    }

    art.addEventListener("click", function(event) {
        const target = event.target.closest("[data-spot]");

        if (target) {
            inspect(target.dataset.spot);
        }
    });

    art.addEventListener("keydown", function(event) {
        const target = event.target.closest("[data-spot]");

        if (target && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            inspect(target.dataset.spot);
        }
    });

    byId("stationForce").addEventListener("click", forceDoor);
    byId("stationBack").addEventListener("click", () => showPopup(false));

    /**
     * @param {object} [options]
     * @param {boolean} [options.arrived] Une rame est à quai.
     */
    function open({ arrived = false } = {}) {
        state.arrived = arrived;
        state.open = 0;
        state.approach = 0;
        busy = false;
        art.style.transform = "";
        screen.style.setProperty("--fade", 0);
        showPopup(false);
        say(arrived ? "apres.arrivee" : "arrivee");
        screen.classList.add("visible");

        if (arrived && !trainSeen && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            playArrival();
        }

        scene.redraw();
    }

    function close() {
        if (stop) {
            stop();
            stop = null;
        }

        screen.classList.remove("visible", "is-forcing", "is-rumbling");
    }

    return {
        open,
        close,
        resetArrival() {
            trainSeen = false;
        }
    };
}
