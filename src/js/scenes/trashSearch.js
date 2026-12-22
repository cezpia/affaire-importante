/**
 * Fouille de la poubelle : l'intérieur du bidon, plein de déchets.
 *
 * Tout est en vrac dans un tas : des déchets et les morceaux du papier, empilés.
 * On fait glisser les déchets pour voir ce qu'il y a dessous ; un clic sur un
 * morceau de papier le ramasse (on peut aussi le déplacer avant).
 * Une fois tous les morceaux trouvés, le joueur passe au puzzle.
 *
 * Le nombre de morceaux vient de paper/config.js : la scène s'adapte seule.
 */

import { byId, h } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { paper } from "./paper/index.js";
import { createPieceElement } from "./paper/pieceView.js";
import { TRASH_ITEMS } from "./trashItems.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const LEAVE_DURATION_MS = 450;   // idem pour l'animation .heap-piece.is-found
const HIDDEN_PIECES = 2;   // morceaux entièrement cachés sous un gros déchet au départ
// Déchets assez larges et pleins pour couvrir un morceau (pas l'arête, la banane, la chaussette...)
const BIG_ITEMS = ["capsule", "boulePapier", "conserve", "brique"];
const DONE_DELAY_MS = 700;

function shuffle(list) {
    const copy = list.slice();

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

function itemSvg(markup) {
    const svg = document.createElementNS(SVG_NS, "svg");

    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = markup;

    return svg;
}

/**
 * @param {object} options
 * @param {() => void} options.onDone Appelé quand le joueur a trouvé tous les morceaux et continue.
 */
export function createTrashSearchScene({ onDone }) {
    const screen = byId("trashSearchScreen");
    const field = byId("trashField");
    const counter = byId("trashCounter");
    const donePanel = byId("trashDone");
    const doneButton = byId("trashDoneButton");

    const total = paper.pieces.length;
    let found = 0;
    let timers = [];

    function later(callback, delay) {
        timers.push(setTimeout(callback, delay));
    }

    function updateCounter() {
        counter.textContent = t("fouille.compteur")
            .replace("{trouves}", String(found))
            .replace("{total}", String(total));
    }

    /* ---------- Ramassage d'un morceau ---------- */

    function collect(pieceView) {
        // Le morceau part vers le bas, sans gêner les clics sur ce qui est dessous
        pieceView.classList.add("is-found");

        later(function() {
            pieceView.remove();
        }, LEAVE_DURATION_MS);

        found += 1;
        updateCounter();

        if (found === total) {
            later(function() {
                donePanel.hidden = false;
                doneButton.focus();
            }, DONE_DELAY_MS);
        }
    }

    /* ---------- Le tas : tout est en vrac, les déchets se déplacent en glissant ---------- */

    let topLayer = 1;

    function place(element, x, y) {
        element.style.left = x.toFixed(2) + "%";
        element.style.top = y.toFixed(2) + "%";
        element.dataset.x = x;
        element.dataset.y = y;
    }

    function makeDraggable(element, onClick) {
        // Sécurité pour le tactile : le doigt posé sur un objet ne fait jamais défiler ni actualiser
        element.addEventListener("touchstart", function(event) {
            event.preventDefault();
        }, { passive: false });

        element.addEventListener("pointerdown", function(event) {
            if (event.button > 0) {
                return;
            }

            event.preventDefault();
            topLayer += 1;
            element.style.zIndex = String(topLayer);

            const rect = field.getBoundingClientRect();   // tient compte du zoom du jeu
            const startX = event.clientX;
            const startY = event.clientY;
            const originX = Number(element.dataset.x);
            const originY = Number(element.dataset.y);

            element.classList.add("is-dragged");

            let moved = false;

            function move(moveEvent) {
                if (Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) > 5) {
                    moved = true;
                }

                const x = originX + (moveEvent.clientX - startX) / rect.width * 100;
                const y = originY + (moveEvent.clientY - startY) / rect.height * 100;

                place(element, Math.min(Math.max(x, 2), 98), Math.min(Math.max(y, 2), 98));
            }

            function end(endEvent) {
                element.classList.remove("is-dragged");

                // Un simple clic (sans déplacement) déclenche l'action de l'élément
                if (onClick && !moved && endEvent.type === "pointerup") {
                    onClick();
                }

                window.removeEventListener("pointermove", move);
                window.removeEventListener("pointerup", end);
                window.removeEventListener("pointercancel", end);
            }

            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", end);
            window.addEventListener("pointercancel", end);
        });
    }

    // Glisse quelques morceaux exactement sous un gros déchet (placé au-dessus d'eux dans le tas),
    // pour qu'ils ne soient jamais tous visibles dès le départ
    function hideUnderJunk(pieceEntries, junkEntries) {
        const covers = shuffle(junkEntries.filter(function(junk) { return BIG_ITEMS.includes(junk.id); }));
        let hidden = 0;

        shuffle(pieceEntries).forEach(function(piece) {
            const index = covers.findIndex(function(junk) { return junk.layer > piece.layer; });

            if (hidden >= HIDDEN_PIECES || index === -1) {
                return;
            }

            const cover = covers.splice(index, 1)[0];

            place(piece.element, cover.x, cover.y);
            // même orientation que le déchet : aucun coin ne dépasse
            piece.element.style.transform = "translate(-50%, -50%) rotate(" + cover.angleDeg + "deg)";
            hidden += 1;
        });
    }

    /* ---------- Construction de la scène ---------- */

    function build() {
        field.textContent = "";
        donePanel.hidden = true;
        found = 0;
        topLayer = 1;
        updateCounter();

        // Ordre d'empilement (du fond vers le dessus) : les morceaux sont plutôt enfouis
        const junkCount = total * 2 + 6;
        const kinds = shuffle(TRASH_ITEMS);
        const stack = [];

        for (let k = 0; k < junkCount; k++) {
            stack.push({ junk: kinds[k % kinds.length] });
        }

        shuffle(paper.pieces).forEach(function(piece) {
            const index = Math.floor(Math.random() * (stack.length * 0.4));

            stack.splice(index, 0, { piece });
        });

        const placedJunk = [];
        const placedPieces = [];

        stack.forEach(function(entry, layer) {
            // Position au hasard dans une ellipse (concentrée vers le centre)
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.sqrt(Math.random());
            const x = 50 + Math.cos(angle) * radius * 24;
            const y = 50 + Math.sin(angle) * radius * 22;
            let element;

            if (entry.piece) {
                element = h("div", { class: "heap-piece", "aria-label": t("fouille.morceau") });
                element.style.transform = "translate(-50%, -50%) rotate(" + Math.round(Math.random() * 360) + "deg)";
                element.append(createPieceElement(paper, entry.piece, 0.3));
                // glisser = déplacer le morceau ; simple clic = le prendre
                makeDraggable(element, function() {
                    collect(element);
                });
            } else {
                element = h("div", { class: "heap-junk", role: "img", "aria-label": t("fouille.dechets." + entry.junk.id) });
                element.style.transform = "translate(-50%, -50%) rotate(" + Math.round((Math.random() * 2 - 1) * 180) + "deg)";
                element.append(itemSvg(entry.junk.svg));
                makeDraggable(element);
            }

            if (entry.piece) {
                placedPieces.push({ element, layer });
            } else {
                const angleDeg = parseInt(element.style.transform.match(/rotate\((-?\d+)deg/)[1], 10);

                placedJunk.push({ element, layer, x, y, angleDeg, id: entry.junk.id });
            }

            element.style.zIndex = String(layer);
            place(element, x, y);
            field.append(element);
            topLayer = Math.max(topLayer, layer);
        });

        hideUnderJunk(placedPieces, placedJunk);
    }

    doneButton.addEventListener("click", function() {
        doneButton.disabled = true;
        onDone();
    });

    function open() {
        doneButton.disabled = false;
        build();
        screen.classList.add("visible");
    }

    function close() {
        timers.forEach(clearTimeout);
        timers = [];
        screen.classList.remove("visible");
    }

    return { open, close };
}
