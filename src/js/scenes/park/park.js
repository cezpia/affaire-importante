/**
 * Parc des Pigeons : discussion avec Frédéric, puis arrivée du Boss.
 *
 * Même principe que l'intro : boîte de dialogue, texte écrit lettre par
 * lettre, clic pour continuer. Les textes sont dans TEXTES.parc.
 *
 * Le dialogue est construit au fil des choix du joueur : `lines` démarre avec
 * deux répliques, puis `choose()` y ajoute la suite de la branche choisie.
 *
 * Une réplique peut porter :
 *   choice  : "branch" | "boss" : des boutons de réponse suivent la réplique
 *   exit    : le pigeon sort par la droite
 *   enter   : un nouveau pigeon (`image`) arrive par la droite
 *   speaker : remplace le nom affiché (par défaut Frédéric)
 *
 * Après la dernière réplique, la boîte de dialogue disparaît et le joueur doit
 * cliquer sur la poubelle pour passer à la suite (`onFinish`).
 */

import { byId, flushStyles } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { createTypewriter } from "../../core/typewriter.js";
import { TEXTES } from "../../data/textes.js";
import { createWind } from "./wind.js";

const TYPING_DELAY_MS = 26;         // un peu plus lent que l'intro (18 ms)
const PIGEON_MOVE_DURATION_MS = 1050;   // à garder synchronisé avec la transition CSS de .park-pigeon
const BOSS_MAX_HEIGHT = "60cqh";    // le boss peut être plus grand que Frédéric
const FREDERIC_IMAGE = "assets/images/pigeon1.webp";

/**
 * @param {object} options
 * @param {() => void} options.onFinish Appelé quand le joueur clique sur la poubelle, après la dernière réplique.
 */
export function createParkScene({ onFinish }) {
    const screen = byId("parkScreen");
    const box = byId("parkDialogue");
    const text = byId("parkText");
    const hint = byId("parkHint");
    const nextButton = byId("parkNext");
    const choices = byId("parkChoices");
    const trash = byId("parkTrash");
    const speaker = box.querySelector(".speaker");
    const pigeon = screen.querySelector(".park-pigeon");
    const pigeonImage = pigeon.querySelector("img");

    const wind = createWind(screen);

    let lines = [];
    let index = 0;
    let waitingForChoice = false;
    let pigeonMoving = false;
    let moveTimer = null;
    let finished = false;

    const typewriter = createTypewriter({
        target: text,
        delay: TYPING_DELAY_MS,
        onStart() {
            hint.textContent = t("indice.terminerTexte");
            nextButton.hidden = false;
            nextButton.textContent = t("bouton.terminer");
        },
        onFinish() {
            const line = lines[index];

            // Réplique suivie d'un choix : on affiche les réponses, la suite attend le choix
            if (line.choice) {
                showChoices(line.choice);
                return;
            }

            const isLast = index === lines.length - 1;

            hint.textContent = t("indice.continuer");
            nextButton.textContent = isLast ? t("parc.boutonFin") : t("bouton.suivant");
        }
    });

    /* ---------- Pigeon : sortie à droite, retour du chef ----------
       Le pigeon glisse (transition CSS sur `left`). */

    function setPigeonRatio(image) {
        if (image.naturalWidth) {
            pigeon.style.setProperty("--ratio", (image.naturalHeight / image.naturalWidth).toFixed(3));
        }
    }

    pigeonImage.addEventListener("load", function() {
        setPigeonRatio(pigeonImage);
    });

    function pigeonLeaves() {
        pigeon.classList.add("is-away");
    }

    // Le chef arrive de la droite, à la place de Frédéric
    function pigeonArrives(imageSrc) {
        // Charge d'abord l'image pour connaître sa forme (donc sa taille) avant de la placer
        const preload = new Image();

        preload.onload = function() {
            pigeonImage.src = imageSrc;
            setPigeonRatio(preload);
            pigeon.style.setProperty("--max-height", BOSS_MAX_HEIGHT);

            // Placé hors écran directement à sa bonne taille, sans animation...
            pigeon.classList.add("no-transition", "is-away");
            flushStyles(pigeon);

            // ...puis il revient en glissant, sans changer de taille
            pigeon.classList.remove("no-transition", "is-away");
        };

        preload.src = imageSrc;
    }

    // Lance un mouvement du pigeon : le texte ne l'attend pas
    function startPigeonMove(move) {
        endPigeonMove();

        pigeonMoving = true;
        move();

        moveTimer = setTimeout(function() {
            pigeonMoving = false;
        }, PIGEON_MOVE_DURATION_MS);
    }

    // Si on passe pendant un mouvement, il se termine tout de suite
    // (comme les animations de l'intro)
    function endPigeonMove() {
        if (!pigeonMoving) {
            return;
        }

        clearTimeout(moveTimer);
        pigeonMoving = false;

        pigeon.classList.add("no-transition");
        flushStyles(pigeon);
        pigeon.classList.remove("no-transition");
    }

    /* ---------- Dialogue ---------- */

    function showLine(number) {
        index = number;

        const line = lines[number];

        choices.hidden = true;

        // À partir du 2e dialogue, Frédéric reprend sa place normale
        pigeon.classList.toggle("is-small", number === 0);

        // Le mouvement du pigeon se lance en même temps que le texte (comme l'intro)
        if (line.exit) {
            startPigeonMove(pigeonLeaves);
        } else if (line.enter) {
            startPigeonMove(function() {
                pigeonArrives(line.image);
            });
        }

        speaker.textContent = line.speaker || t("parc.locuteur");
        typewriter.start(line.text);
    }

    function answersFor(kind) {
        if (kind === "boss") {
            return [{ key: "boss", label: t("parc.choixChef") }];
        }

        return [
            { key: "slay", label: t("parc.choix.slay") },
            { key: "affreux", label: t("parc.choix.affreux") }
        ];
    }

    // Crée les boutons de réponse au-dessus de la boîte
    function showChoices(kind) {
        waitingForChoice = true;

        choices.textContent = "";

        answersFor(kind).forEach(function(answer) {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "park-choice-btn";
            button.textContent = answer.label;

            button.addEventListener("click", function(event) {
                event.stopPropagation();
                choose(answer.key);
            });

            choices.appendChild(button);
        });

        choices.hidden = false;
        hint.textContent = t("parc.indiceChoix");
        nextButton.hidden = true;
    }

    function advance() {
        if (finished || waitingForChoice) {
            return;
        }

        // Le texte s'écrit encore : on le révèle entièrement
        if (typewriter.isTyping) {
            typewriter.finish();
            return;
        }

        if (index >= lines.length - 1) {
            finish();
            return;
        }

        // Passer : un mouvement encore en cours se termine tout de suite
        endPigeonMove();
        showLine(index + 1);
    }

    // Le joueur clique sur une réponse : la suite du dialogue dépend de ce choix
    function choose(key) {
        if (!waitingForChoice) {
            return;
        }

        waitingForChoice = false;
        choices.hidden = true;

        // Le boss arrive, raconte ce qu'il a vu, puis s'en va à sa dernière réplique
        const bossName = t("parc.boss.nom");
        const bossReplies = TEXTES.parc.boss.suite;
        const bossLines = [
            {
                text: t("parc.boss.texte"),
                speaker: bossName,
                image: t("parc.boss.image"),
                enter: true
            }
        ].concat(bossReplies.map(function(reply, i) {
            return { text: reply, speaker: bossName, exit: i === bossReplies.length - 1 };
        }));

        let next;

        if (key === "boss") {
            // Frédéric répond, s'en va pendant son "...", puis le boss arrive pendant sa réplique
            next = [
                { text: t("parc.reponseChef") },
                { text: t("parc.attente"), exit: true }
            ].concat(bossLines);
        } else if (key === "affreux") {
            // Frédéric, vexé, s'en va dès sa dernière réplique : pas de choix,
            // son "..." arrive quand il est déjà parti, puis le boss arrive
            const replies = TEXTES.parc.suites.affreux;

            next = replies.map(function(reply, i) {
                return { text: reply, exit: i === replies.length - 1 };
            }).concat([{ text: t("parc.attente") }], bossLines);
        } else {
            // Les deux répliques de la branche ; la dernière demande de parler au chef
            const replies = TEXTES.parc.suites[key];

            next = replies.map(function(reply, i) {
                return { text: reply, choice: i === replies.length - 1 ? "boss" : null };
            });
        }

        lines = lines.concat(next);
        advance();
    }

    // Dernière réplique passée : la boîte disparaît, la poubelle devient cliquable
    function finish() {
        finished = true;
        typewriter.stop();

        screen.classList.add("dialogue-done");
        trash.disabled = false;
    }

    trash.addEventListener("click", function() {
        if (!finished || trash.disabled) {
            return;
        }

        trash.disabled = true;
        onFinish();
    });

    box.addEventListener("click", advance);

    box.addEventListener("keydown", function(event) {
        if (event.target !== box) {
            return;
        }

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            advance();
        }
    });

    /* ---------- Scène ---------- */

    function open() {
        screen.classList.add("visible");
        screen.classList.remove("dialogue-done");
        trash.disabled = true;

        // Remise à zéro du pigeon (sans animation) : petit, à droite, image de Frédéric
        pigeon.classList.add("no-transition");
        pigeon.classList.remove("is-away");
        pigeon.style.removeProperty("--ratio");
        pigeon.style.removeProperty("--max-height");
        pigeon.classList.add("is-small");   // premier dialogue : Frédéric est petit
        pigeonImage.src = FREDERIC_IMAGE;
        flushStyles(pigeon);
        pigeon.classList.remove("no-transition");

        wind.start();

        lines = [
            { text: TEXTES.parc.debut },
            { text: TEXTES.parc.presentation, choice: "branch" }
        ];
        waitingForChoice = false;
        pigeonMoving = false;
        finished = false;

        showLine(0);
    }

    function close() {
        typewriter.stop();
        clearTimeout(moveTimer);
        screen.classList.remove("visible");
    }

    return { open, close };
}
