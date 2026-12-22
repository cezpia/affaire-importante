/**
 * Gestionnaire de fenêtres du faux OS : ouvrir, réduire, fermer, déplacer,
 * mettre au premier plan, et barre des tâches associée.
 */

import { h } from "../../core/dom.js";
import { t } from "../../core/i18n.js";

const NARROW_DESKTOP_PX = 600;
const CASCADE_STEPS = 6;

/**
 * @param {object} options
 * @param {HTMLElement} options.desktop  Le bureau (contient les .os-window).
 * @param {HTMLElement} options.taskbar  Conteneur des boutons de la barre des tâches.
 */
export function createWindowManager({ desktop, taskbar }) {
    /** @type {Record<string, HTMLElement>} */
    const windows = {};
    /** @type {Record<string, HTMLButtonElement>} */
    const taskButtons = {};

    let topZIndex = 10;
    let openCount = 0;
    let drag = null;

    desktop.querySelectorAll(".os-window").forEach(function(win) {
        const app = win.dataset.app;

        windows[app] = win;

        // Nom affiché dans la barre des tâches
        win.dataset.title = t("os.fenetres." + app + ".tache");

        bindWindow(app, win);
    });

    /* ---------- Placement ---------- */

    // Les fenêtres s'ouvrent en cascade (ou en haut à gauche sur petit écran)
    function placeWindow(win) {
        const step = openCount % CASCADE_STEPS;
        openCount++;

        if (desktop.clientWidth < NARROW_DESKTOP_PX) {
            win.style.left = "8px";
            win.style.top = "8px";
        } else {
            win.style.left = (40 + step * 28) + "px";
            win.style.top = (24 + step * 24) + "px";
        }
    }

    /* ---------- Barre des tâches ---------- */

    function setActiveTask(app) {
        Object.keys(taskButtons).forEach(function(key) {
            taskButtons[key].classList.toggle("is-active", key === app);
        });
    }

    function ensureTaskButton(app) {
        if (taskButtons[app]) {
            return;
        }

        const button = h("button", {
            type: "button",
            class: "os-task",
            text: windows[app].dataset.title,
            onClick() {
                if (windows[app].hidden) {
                    open(app);
                } else if (button.classList.contains("is-active")) {
                    minimize(app);
                } else {
                    focus(app);
                }
            }
        });

        taskButtons[app] = button;
        taskbar.appendChild(button);
    }

    function removeTaskButton(app) {
        if (taskButtons[app]) {
            taskButtons[app].remove();
            delete taskButtons[app];
        }
    }

    /* ---------- Actions ---------- */

    function focus(app) {
        topZIndex++;
        windows[app].style.zIndex = topZIndex;
        setActiveTask(app);
    }

    function open(app) {
        const win = windows[app];

        if (!win) {
            return;
        }

        if (win.hidden) {
            win.hidden = false;
            placeWindow(win);
        }

        focus(app);
        ensureTaskButton(app);
    }

    function minimize(app) {
        windows[app].hidden = true;
        setActiveTask(null);
    }

    function close(app) {
        windows[app].hidden = true;
        removeTaskButton(app);
    }

    /* ---------- Boutons et déplacement d'une fenêtre ---------- */

    function bindWindow(app, win) {
        const titlebar = win.querySelector(".os-titlebar");

        win.addEventListener("pointerdown", function() {
            if (!win.hidden) {
                focus(app);
            }
        });

        win.querySelector("[data-close]").addEventListener("click", function() {
            close(app);
        });

        win.querySelector("[data-min]").addEventListener("click", function() {
            minimize(app);
        });

        titlebar.addEventListener("pointerdown", function(event) {
            if (event.target.closest("button")) {
                return;
            }

            drag = {
                win,
                startX: event.clientX,
                startY: event.clientY,
                left: win.offsetLeft,
                top: win.offsetTop
            };

            titlebar.setPointerCapture(event.pointerId);
        });

        titlebar.addEventListener("pointermove", function(event) {
            if (!drag || drag.win !== win) {
                return;
            }

            const maxLeft = desktop.clientWidth - win.offsetWidth;
            const maxTop = desktop.clientHeight - win.offsetHeight;

            const left = drag.left + (event.clientX - drag.startX);
            const top = drag.top + (event.clientY - drag.startY);

            win.style.left = Math.max(0, Math.min(left, maxLeft)) + "px";
            win.style.top = Math.max(0, Math.min(top, maxTop)) + "px";
        });

        function endDrag() {
            drag = null;
        }

        titlebar.addEventListener("pointerup", endDrag);
        titlebar.addEventListener("pointercancel", endDrag);
    }

    return { open, close, minimize, focus };
}
