/**
 * PLACEHOLDER (développement) : écran provisoire affiché après le parc, en
 * attendant la vraie suite de l'histoire. À remplacer par la prochaine scène
 * (voir le `onFinish` du parc dans main.js).
 */

import { byId } from "../core/dom.js";

export function createDevPlaceholderScene() {
    const screen = byId("devPlaceholderScreen");
    const title = byId("devPlaceholderTitle");

    return {
        open() {
            screen.classList.add("visible");
            title.focus();
        },
        close() {
            screen.classList.remove("visible");
        }
    };
}
