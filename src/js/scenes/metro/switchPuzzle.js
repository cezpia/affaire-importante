/**
 * Le puzzle des aiguillages : des métros partent de l'ARRIVÉE et filent de base
 * vers la SORTIE ; celui qui sort ou finit dans une impasse disparaît, et un
 * autre arrive une seconde plus tard. Trois boutons basculent chacun deux
 * aiguillages (numéros sur les post-it). Il faut amener le métro à notre
 * station en appuyant au bon moment.
 *
 * Réglages : BUTTONS (câblage), INITIAL (position de départ), SPEED ; le tracé
 * est dans network.js.
 */

import { byId, h, restartAnimation } from "../../core/dom.js";
import { TEXTES } from "../../data/textes.js";
import { advance, edgeAt, edgeLength, EDGES, pointAt, START, SWITCHES } from "./network.js";

const SPEED = 55;     // unités du plan par seconde
const NEXT_TRAIN_MS = 1000;
const BLADE = 22;     // longueur dessinée d'un aiguillage de chaque côté

// Aiguillages (0 à 5) basculés par chaque bouton, de A à C : 1 et 4, 3 et 5,
// 2 et 6. La station demande les voies 0, 0, 1, 1, 1, 1.
//   - B (3 et 5) : une fois au départ, puis on n'y touche plus ;
//   - A (1 et 4) : après que le métro a passé le 1, avant le 4 ;
//   - C (2 et 6) : après que le métro a passé le 2, avant le 6.
// A et C doivent être pressés en route : aucune position fixe ne marche.
const BUTTONS = [[0, 3], [2, 4], [1, 5]];

// false = voie 0, true = voie 1 (au départ, tout mène à la sortie)
const INITIAL = [false, false, false, false, false, false];

const path = (points) => "M" + points.map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join("L");
const label = (x, y, content, extra = "") => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${content}</text>`;

/** Une voie, sans les bouts occupés par les aiguillages. */
function rail(name) {
    const edge = EDGES[name];
    const length = edgeLength(name);
    const from = edge.from?.includes(".") ? BLADE : 0;
    const to = length - (edge.to?.includes(".") ? BLADE : 0);
    const points = [];

    for (let i = 0, steps = Math.ceil((to - from) / 4); i <= steps; i++) {
        const { x, y } = pointAt(name, from + (to - from) * i / steps);

        points.push([x, y]);
    }

    return `<path d="${path(points)}" class="net-rail"/>`;
}

/** La courbe d'un aiguillage, du tronc vers la voie 0 ou 1. */
function blade(node, side) {
    const near = function(port) {
        const { name, atStart } = edgeAt(node.name + "." + port);
        const { x, y } = pointAt(name, atStart ? BLADE : edgeLength(name) - BLADE);

        return x.toFixed(1) + " " + y.toFixed(1);
    };

    return `M${near("t")}Q${node.at[0]} ${node.at[1]} ${near(side)}`;
}

const trainTransform = function(train) {
    const { x, y, angle } = pointAt(train.edge, train.distance);

    return `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`;
};

export function drawNetwork(switches, solved, train) {
    const texts = TEXTES.controle;
    let svg = Object.keys(EDGES).map(rail).join("");

    // Les heurtoirs des impasses et leurs noms
    Object.entries(EDGES).forEach(function([name, edge]) {
        if (edge.to === null) {
            const [x, y] = edge.points.at(-1);
            const inward = x > edge.points.at(-2)[0] ? -22 : 24;

            svg += `<rect x="${x - 3}" y="${y - 7}" width="6" height="14" class="net-buffer"/>`;
            svg += label(x + inward, y - 10, texts.impasses[name]);
        }
    });

    svg += label(36, 222, texts.finArrivee) + label(364, 222, texts.issue);
    svg += `<path d="M370 243l10 -8l-10 -8" class="net-arrow"/><path d="M34 243l10 -8l-10 -8" class="net-arrow"/>`;

    SWITCHES.forEach(function(node, i) {
        const side = Number(switches[i]);
        const [bx, by] = node.badge;

        svg += `<g class="net-switch" data-switch="${i}">
            <path d="${blade(node, 1 - side)}" class="net-blade is-off"/>
            <path d="${blade(node, side)}" class="net-blade"/>
            <rect x="${bx - 8}" y="${by - 8}" width="16" height="16" rx="3"/>${label(bx, by + 3.6, i + 1)}</g>`;
    });

    // Notre station : un quai et son marqueur
    const [sx, sy] = EDGES.platform.points.at(-1);

    svg += `<g class="net-station${solved ? " is-reached" : ""}">
        <rect x="${sx - 12}" y="${sy + 7}" width="46" height="7" rx="1"/>
        <circle cx="${sx - 14}" cy="${sy}" r="7" class="net-ping"/><circle cx="${sx - 14}" cy="${sy}" r="5"/>
        ${label(sx + 2, sy - 13, texts.ici)}</g>`;

    svg += `<g class="net-train" transform="${trainTransform(train)}" opacity="${train.gone ? 0 : 1}">
        <rect x="-13" y="-6.5" width="26" height="13" rx="4"/>
        <path d="M-8 -2.5h4v5h-4zM-2 -2.5h4v5h-4z" class="net-window"/>
        <circle cx="10" cy="0" r="2.2" class="net-head"/></g>`;

    return svg;
}

/**
 * @param {object} options
 * @param {() => void} options.onChange Appelé quand le réseau change (manœuvre, arrivée).
 */
export function createSwitchPuzzle({ onChange }) {
    const network = byId("networkMap");
    const panel = byId("switchButtons");
    const status = byId("switchStatus");
    const texts = TEXTES.controle;

    let switches;
    let pressed;
    let train;
    let solved;
    let waited = 0;    // temps écoulé depuis la disparition du métro, en ms
    let frame = 0;
    let last = null;

    const buttons = BUTTONS.map(function(wired, index) {
        const numbers = wired.map((i) => i + 1).join(" · ");

        return h("button", {
            type: "button",
            class: "switch-button",
            "aria-label": `${texts.bouton} ${String.fromCharCode(65 + index)} : ${texts.aiguillages} ${numbers}`,
            onClick: () => press(index)
        },
            h("span", { class: "switch-lamp", "aria-hidden": "true" }),
            String.fromCharCode(65 + index)
        );
    });

    // Sous chaque bouton, quelqu'un a collé un post-it avec ses aiguillages
    panel.append(...buttons.map(function(button, index) {
        const note = h("span", {
            class: "switch-note",
            "aria-hidden": "true",
            text: BUTTONS[index].map((i) => i + 1).join(", ")
        });

        return h("div", { class: "switch-cell" }, button, note);
    }));

    function render() {
        network.innerHTML = drawNetwork(switches, solved, train);   // contenu fixe du jeu

        buttons.forEach(function(button, index) {
            button.setAttribute("aria-pressed", String(pressed[index]));
            button.disabled = solved;
        });

        byId("switchReset").hidden = solved;
        status.textContent = solved ? texts.reussi : texts.consigne;
        status.classList.toggle("is-solved", solved);
    }

    function press(index) {
        pressed[index] = !pressed[index];

        BUTTONS[index].forEach(function(i) {
            switches[i] = !switches[i];
        });

        render();

        // Les aiguillages manœuvrés clignotent
        BUTTONS[index].forEach(function(i) {
            restartAnimation(network.querySelector(`[data-switch="${i}"]`), "is-moving");
        });

        onChange();
    }

    function reset() {
        switches = INITIAL.slice();
        pressed = BUTTONS.map(() => false);
        train = { ...START };
        waited = 0;
        solved = false;
        render();
        onChange();
    }

    function roll(elapsed) {
        if (train.gone) {
            waited += elapsed * 1000;

            if (waited >= NEXT_TRAIN_MS) {
                train = { ...START };
            }

            return;
        }

        const result = advance(train, switches, SPEED * elapsed);

        if (result === "lost") {
            train.gone = true;
            waited = 0;
        } else if (result === "station") {
            solved = true;
            render();
            onChange();
        }
    }

    function tick(now) {
        // Le métro suit le temps réel, même sur un appareil lent ; après une
        // longue pause (onglet masqué), pas plus d'une demi-seconde d'un coup
        const elapsed = last === null ? 0 : Math.min((now - last) / 1000, 0.5);

        last = now;

        if (!solved) {
            roll(elapsed);

            // Le métro est dessiné deux fois : sur le pupitre et dans la salle
            const transform = trainTransform(train);

            network.closest(".metro-screen").querySelectorAll(".net-train").forEach(function(element) {
                element.setAttribute("transform", transform);
                element.setAttribute("opacity", train.gone ? 0 : 1);
            });
        }

        frame = requestAnimationFrame(tick);
    }

    byId("switchReset").addEventListener("click", reset);

    return {
        reset,
        start() {
            cancelAnimationFrame(frame);
            last = null;
            frame = requestAnimationFrame(tick);
        },
        stop() {
            cancelAnimationFrame(frame);
        },
        get solved() {
            return solved;
        },
        get switches() {
            return switches;
        },
        get train() {
            return train;
        }
    };
}
