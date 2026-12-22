/**
 * Puzzle : remettre les morceaux du papier déchiré dans l'ordre.
 *
 *   - glisser un morceau pour le déplacer ;
 *   - cliquer sur un morceau pour le faire tourner de 90°.
 *
 * Une fois le puzzle réussi, la brochure reste déplaçable (d'un seul bloc),
 * mais plus rotation ni démontage.
 *
 * Quand un morceau (bien orienté) est déposé près de son voisin, il s'aimante.
 * Les morceaux déjà assemblés se déplacent ensemble. Le puzzle est réussi quand
 * tous les morceaux forment un seul bloc, bien orienté.
 *
 * Le nombre de morceaux vient de paper/config.js : rien à changer ici.
 */

import { byId, h } from "../core/dom.js";
import { t } from "../core/i18n.js";
import { paper } from "./paper/index.js";
import { createPieceElement } from "./paper/pieceView.js";

const CLICK_TOLERANCE_PX = 5;      // en dessous, un « glissement » est un simple clic
const ALIGNED_TOLERANCE_PX = 2;    // deux morceaux sont « assemblés » s'ils sont aussi bien placés
const HEADER_PX = 90;   // hauteur du titre + consigne, évitée à la mise en place
const SNAP_DISTANCE = 0.14;        // distance d'aimantation, en fraction de la taille d'une case
const BOARD_FILL = { width: 0.6, height: 0.7 };   // part du plateau que prend la brochure assemblée
const SOLVED_DELAY_MS = 600;
const KEY_STEP_PX = 12;

function shuffle(list) {
    const copy = list.slice();

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

/**
 * @param {object} options
 * @param {() => void} options.onSolved Appelé quand le joueur continue après avoir réussi.
 */
export function createPuzzleScene({ onSolved }) {
    const screen = byId("puzzleScreen");
    const board = byId("puzzleBoard");
    const solvedPanel = byId("puzzleSolved");
    const continueButton = byId("puzzleContinue");

    let pieces = [];
    let scale = 1;
    let cell = { width: 0, height: 0 };
    let solved = false;
    let topLayer = 1;
    let drag = null;
    let timer = null;
    let tapes = new Map();   // un petit morceau de scotch par couple de morceaux assemblés

    /* ---------- Géométrie ---------- */

    function boxSize() {
        return {
            width: (paper.cellWidth + paper.margin * 2) * scale,
            height: (paper.cellHeight + paper.margin * 2) * scale
        };
    }

    function place(piece) {
        piece.element.style.left = piece.x.toFixed(1) + "px";
        piece.element.style.top = piece.y.toFixed(1) + "px";
        piece.shadow.style.left = piece.element.style.left;
        piece.shadow.style.top = piece.element.style.top;
    }

    function turn(piece) {
        // `quarterTurns` ne fait qu'augmenter : de 270° on passe à 360° (et non à 0°),
        // sinon le navigateur animerait un retour de 3 quarts de tour en sens inverse
        piece.element.style.transform = "rotate(" + (piece.quarterTurns * 90) + "deg)";
        piece.shadow.style.transform = piece.element.style.transform;
    }

    // Écart (en px) entre la position réelle de `a` et celle qu'elle aurait si elle était bien collée à `b`
    function offsetFrom(a, b) {
        return {
            x: (a.x - b.x) - (a.data.col - b.data.col) * cell.width,
            y: (a.y - b.y) - (a.data.row - b.data.row) * cell.height
        };
    }

    function isAligned(a, b) {
        if (a.rotation !== 0 || b.rotation !== 0) {
            return false;
        }

        const gap = offsetFrom(a, b);

        return Math.abs(gap.x) <= ALIGNED_TOLERANCE_PX && Math.abs(gap.y) <= ALIGNED_TOLERANCE_PX;
    }

    function areNeighbors(a, b) {
        return Math.abs(a.data.col - b.data.col) + Math.abs(a.data.row - b.data.row) === 1;
    }

    function pairKey(a, b) {
        return Math.min(a.data.index, b.data.index) + "-" + Math.max(a.data.index, b.data.index);
    }

    // Tous les morceaux assemblés (de proche en proche) avec `start`.
    // « Assemblés » = collés au dépôt (un morceau de scotch) : frôler la bonne place en glissant ne suffit pas.
    function connectedGroup(start) {
        const group = [start];

        for (let k = 0; k < group.length; k++) {
            pieces.forEach(function(other) {
                if (!group.includes(other) && tapes.has(pairKey(group[k], other))) {
                    group.push(other);
                }
            });
        }

        return group;
    }

    /* ---------- Scotch : marque les morceaux assemblés ---------- */

    // Replace le scotch des couples assemblés. Avec `attachNew` (au dépôt seulement), les couples
    // voisins et bien alignés sont collés : on ajoute alors leur scotch, une fois pour toutes.
    function updateTapes(attachNew) {
        const margin = paper.margin * scale;
        const joined = new Set();

        pieces.forEach(function(a) {
            pieces.forEach(function(b) {
                const key = pairKey(a, b);

                if (a.data.index >= b.data.index || !areNeighbors(a, b)) {
                    return;
                }

                let tape = tapes.get(key);

                if (!tape && attachNew && isAligned(a, b)) {
                    tape = h("span", { class: "puzzle-tape" });
                    tape.style.setProperty("--tilt", ((Math.random() * 2 - 1) * 14).toFixed(1) + "deg");
                    board.append(tape);
                    tapes.set(key, tape);
                }

                if (!tape) {
                    return;
                }

                joined.add(a);
                joined.add(b);

                // `first` : le morceau en haut / à gauche ; la jointure est sur son bord bas / droit
                const first = a.data.col < b.data.col || a.data.row < b.data.row ? a : b;
                const horizontal = a.data.row === b.data.row;
                const x = first.x + margin + (horizontal ? cell.width : cell.width / 2);
                const y = first.y + margin + (horizontal ? cell.height / 2 : cell.height);

                tape.style.left = x.toFixed(1) + "px";
                tape.style.top = y.toFixed(1) + "px";
                // Le scotch est toujours dessiné « couché » ; on le tourne de 90° pour une jointure horizontale
                const shortSide = Math.min(cell.width, cell.height);

                tape.style.setProperty("--base", horizontal ? "0deg" : "90deg");
                tape.style.width = (shortSide * 0.32).toFixed(1) + "px";
                tape.style.height = (shortSide * 0.15).toFixed(1) + "px";
                tape.style.zIndex = String(Math.max(Number(a.element.style.zIndex) || 0, Number(b.element.style.zIndex) || 0));
            });
        });

        // Un morceau assemblé n'a plus d'ombre propre : c'est la couche d'ombre du groupe qui s'affiche
        pieces.forEach(function(piece) {
            piece.element.classList.toggle("is-joined", joined.has(piece));
            piece.shadow.hidden = !joined.has(piece);
        });
    }

    /* ---------- Aimantation et victoire ---------- */

    // Après un dépôt : le groupe se colle au morceau le plus proche s'il est assez près
    function snap(group) {
        const limit = SNAP_DISTANCE * Math.min(cell.width, cell.height);
        let best = null;

        group.forEach(function(piece) {
            if (piece.rotation !== 0) {
                return;
            }

            pieces.forEach(function(other) {
                if (group.includes(other) || other.rotation !== 0 || !areNeighbors(piece, other)) {
                    return;
                }

                const gap = offsetFrom(piece, other);
                const distance = Math.hypot(gap.x, gap.y);

                if (distance <= limit && (!best || distance < best.distance)) {
                    best = { gap, distance };
                }
            });
        });

        if (best) {
            group.forEach(function(piece) {
                piece.x -= best.gap.x;
                piece.y -= best.gap.y;
                place(piece);
            });
        }

        updateTapes(true);
    }

    function checkSolved() {
        if (solved || connectedGroup(pieces[0]).length !== pieces.length) {
            return;
        }

        solved = true;
        board.classList.add("is-solved");

        timer = setTimeout(function() {
            solvedPanel.hidden = false;
            continueButton.focus();
        }, SOLVED_DELAY_MS);
    }

    /* ---------- Rotation et déplacement ---------- */

    function rotate(piece) {
        piece.quarterTurns += 1;
        piece.rotation = piece.quarterTurns % 4;
        turn(piece);
        checkSolved();
    }

    // Déplace un groupe de (dx, dy) sans le laisser sortir du plateau
    function moveGroup(group, origins, dx, dy) {
        const size = boxSize();
        let minX = -Infinity;
        let maxX = Infinity;
        let minY = -Infinity;
        let maxY = Infinity;

        // La boîte d'un morceau a une marge vide autour du papier : elle peut dépasser de l'écran
        // d'autant, pour que le papier lui-même aille jusqu'aux bords
        const margin = paper.margin * scale;

        origins.forEach(function(origin) {
            minX = Math.max(minX, -margin - origin.x);
            maxX = Math.min(maxX, board.clientWidth - size.width + margin - origin.x);
            minY = Math.max(minY, -margin - origin.y);
            maxY = Math.min(maxY, board.clientHeight - size.height + margin - origin.y);
        });

        const clampedX = Math.min(maxX, Math.max(minX, dx));
        const clampedY = Math.min(maxY, Math.max(minY, dy));

        group.forEach(function(piece, k) {
            piece.x = origins[k].x + clampedX;
            piece.y = origins[k].y + clampedY;
            place(piece);
        });

        updateTapes();
    }

    // Tout le groupe passe au même niveau : les ombres sont sous l'ensemble des morceaux du groupe
    // (z pair) et les morceaux au-dessus (z impair), donc un morceau n'ombre jamais son voisin collé.
    function bringToFront(group) {
        topLayer += 1;

        group.forEach(function(piece) {
            piece.shadow.style.zIndex = String(topLayer * 2);
            piece.element.style.zIndex = String(topLayer * 2 + 1);
        });

        updateTapes();   // le scotch reste au niveau de ses deux morceaux
    }

    function attach(piece) {
        const element = piece.element;

        element.addEventListener("pointerdown", function(event) {
            if (event.button > 0) {
                return;
            }

            event.preventDefault();
            try {
                element.setPointerCapture(event.pointerId);
            } catch (error) {
                // pointeur déjà relâché : le glissement continue quand même sur le morceau
            }

            // Rapport entre pixels de l'écran et pixels du jeu (le jeu peut être agrandi par `zoom`)
            const ratio = board.offsetWidth ? board.getBoundingClientRect().width / board.offsetWidth : 1;
            // Une fois réussi, la brochure se déplace d'un seul bloc (on ne peut plus la défaire)
            const group = solved ? pieces.slice() : connectedGroup(piece);

            bringToFront(group);

            drag = {
                piece,
                group,
                ratio: ratio || 1,
                startX: event.clientX,
                startY: event.clientY,
                origins: group.map(function(member) { return { x: member.x, y: member.y }; }),
                moved: false
            };
        });

        element.addEventListener("pointermove", function(event) {
            if (!drag || drag.piece !== piece) {
                return;
            }

            const screenDx = event.clientX - drag.startX;
            const screenDy = event.clientY - drag.startY;

            if (!drag.moved && Math.hypot(screenDx, screenDy) < CLICK_TOLERANCE_PX) {
                return;
            }

            drag.moved = true;
            element.classList.add("is-dragged");
            moveGroup(drag.group, drag.origins, screenDx / drag.ratio, screenDy / drag.ratio);
        });

        function release() {
            if (!drag || drag.piece !== piece) {
                return;
            }

            const finished = drag;

            drag = null;
            element.classList.remove("is-dragged");

            if (solved) {
                return;   // brochure assemblée : on peut la déplacer, mais ni la tourner ni la défaire
            }

            if (finished.moved) {
                snap(finished.group);
                bringToFront(connectedGroup(piece));   // le groupe fusionné partage un seul niveau
                checkSolved();
            } else if (finished.group.length === 1) {
                rotate(piece);   // un morceau déjà assemblé à un autre ne tourne plus
            }
        }

        element.addEventListener("pointerup", release);
        element.addEventListener("pointercancel", release);

        // Au clavier : Entrée / Espace pour tourner, flèches pour déplacer
        element.addEventListener("keydown", function(event) {
            const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();

                if (!solved && connectedGroup(piece).length === 1) {
                    rotate(piece);
                }
            } else if (arrows[event.key]) {
                event.preventDefault();

                const group = solved ? pieces.slice() : connectedGroup(piece);
                const origins = group.map(function(member) { return { x: member.x, y: member.y }; });

                bringToFront(group);
                moveGroup(group, origins, arrows[event.key][0] * KEY_STEP_PX, arrows[event.key][1] * KEY_STEP_PX);

                if (!solved) {
                    snap(group);
                    bringToFront(connectedGroup(piece));
                    checkSolved();
                }
            }
        });
    }

    /* ---------- Mise en place ---------- */

    function build() {
        board.classList.add("no-anim");
        board.textContent = "";
        board.classList.remove("is-solved");
        solvedPanel.hidden = true;
        solved = false;
        drag = null;
        tapes = new Map();

        // Taille d'affichage : la brochure assemblée doit tenir dans le plateau
        scale = Math.min(
            1,
            (board.clientWidth * BOARD_FILL.width) / paper.width,
            (board.clientHeight * BOARD_FILL.height) / paper.height
        );
        cell = { width: paper.cellWidth * scale, height: paper.cellHeight * scale };

        const size = boxSize();

        // Départ : les morceaux sont répartis sur une grille de cases mélangées, avec un peu de désordre
        const slotCols = Math.ceil(Math.sqrt(paper.pieces.length * board.clientWidth / (board.clientHeight - HEADER_PX)));
        const slotRows = Math.ceil(paper.pieces.length / slotCols);
        const slots = shuffle(Array.from({ length: slotCols * slotRows }, function(_, k) { return k; }));

        pieces = paper.pieces.map(function(data, k) {
            const element = h("div", { class: "puzzle-piece", tabIndex: 0, role: "button" });
            const slotX = (slots[k] % slotCols) + 0.5;
            const slotY = Math.floor(slots[k] / slotCols) + 0.5;
            const jitter = function() { return (Math.random() - 0.5) * 0.5; };

            element.style.width = size.width.toFixed(1) + "px";
            element.style.height = size.height.toFixed(1) + "px";
            element.append(createPieceElement(paper, data, scale));
            board.append(element);

            const x = (slotX + jitter()) / slotCols * board.clientWidth - size.width / 2;
            // au départ, on laisse libre la bande du titre (le plateau est plein écran)
            const y = HEADER_PX + (slotY + jitter()) / slotRows * (board.clientHeight - HEADER_PX) - size.height / 2;

            return {
                data,
                element,
                x: Math.min(Math.max(0, x), Math.max(0, board.clientWidth - size.width)),
                y: Math.min(Math.max(0, y), Math.max(0, board.clientHeight - size.height)),
                rotation: 0,
                quarterTurns: Math.floor(Math.random() * 4)
            };
        });

        // Un puzzle déjà résolu au départ serait absurde : au moins un morceau est de travers
        if (pieces.every(function(piece) { return piece.quarterTurns % 4 === 0; })) {
            pieces[0].quarterTurns = 1 + Math.floor(Math.random() * 3);
        }

        pieces.forEach(function(piece) {
            piece.shadow = h("div", { class: "puzzle-piece-shadow", "aria-hidden": "true" });
            piece.shadow.hidden = true;
            piece.shadow.style.width = piece.element.style.width;
            piece.shadow.style.height = piece.element.style.height;
            piece.shadow.append(piece.element.firstElementChild.cloneNode(true));
            board.append(piece.shadow);
            piece.rotation = piece.quarterTurns % 4;
            piece.element.setAttribute("aria-label", t("puzzle.morceau").replace("{numero}", String(piece.data.index + 1)));
            place(piece);
            turn(piece);
            attach(piece);
        });

        // Pas d'animation pour la mise en place initiale : les morceaux arrivent déjà tournés
        board.classList.add("no-anim");
        board.getBoundingClientRect();   // force le calcul du style avant de réactiver les transitions
        requestAnimationFrame(function() {
            board.classList.remove("no-anim");
        });
    }

    // Fenêtre redimensionnée : on ramène dans l'écran les morceaux qui en seraient sortis
    window.addEventListener("resize", function() {
        if (!screen.classList.contains("visible")) {
            return;
        }

        requestAnimationFrame(function() {
            pieces.forEach(function(piece) {
                const group = solved ? pieces.slice() : connectedGroup(piece);

                moveGroup(group, group.map(function(m) { return { x: m.x, y: m.y }; }), 0, 0);
            });
        });
    });

    continueButton.addEventListener("click", function() {
        continueButton.disabled = true;
        onSolved();
    });

    function open() {
        continueButton.disabled = false;
        screen.classList.add("visible");
        build();   // après l'affichage : on a besoin de la taille du plateau
    }

    function close() {
        clearTimeout(timer);
        drag = null;
        screen.classList.remove("visible");
    }

    return { open, close };
}
