/**
 * Infiltration dans le QG : une course dans le couloir, façon « runner », à
 * trois couloirs. On change de couloir, on saute, on glisse.
 *
 * Elle est impossible à gagner, mais ne doit JAMAIS en avoir l'air : aucune
 * rangée ne bouche tout, il y a toujours un passage. Au bout de TRAP_AT
 * secondes, deux rangées se suivent de trop près, l'une libre seulement à un
 * bord, l'autre seulement au bord opposé : on n'a pas le temps de traverser.
 * Textes : TEXTES.qg.infiltration. Dessin : runnerArt.js.
 */

import { byId, restartAnimation } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { TEXTES } from "../../data/textes.js";
import { createPainter, FAR, LANES } from "./runnerArt.js";

const STEP = 1 / 120;        // pas de simulation (s), pour des collisions exactes
const LANE_SPEED = 8;        // couloirs par seconde
const REACH = 0.6;           // demi-profondeur d'un obstacle (unités monde)
const TRAP_AT = 40;          // s : à partir de là, les pièges
const PERCENT_PER_S = 0.4;   // la jauge est lente : on est pris vers 20 %
const TRAP_GAP = 0.08;       // s entre les deux rangées d'un piège (il en faudrait 0,125)
const JUMP_TIME = 0.6;
const SLIDE_TIME = 0.6;
const SAFE_TIME = 1.3;       // répit après un choc
const LIVES = 3;

const TALL = ["guard", "guard", "luggage"];   // à contourner
const LOW = ["vacuum"];                        // à sauter
const HIGH = ["table"];                        // à passer en glissant

const KEYS = {
    ArrowLeft: "left", KeyA: "left",      // KeyA = la touche Q en AZERTY
    ArrowRight: "right", KeyD: "right",
    ArrowUp: "jump", KeyW: "jump", Space: "jump",
    ArrowDown: "slide", KeyS: "slide"
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * @param {object} options
 * @param {() => void} options.onCaught Appelé une fois attrapé.
 */
export function createInfiltrationScene({ onCaught }) {
    const screen = byId("infiltrationScreen");
    const canvas = byId("infiltrationCanvas");
    const pen = canvas.getContext("2d");
    const painter = createPainter(pen);
    const intro = byId("infiltrationIntro");
    const hud = byId("infiltrationHud");
    const bar = byId("infiltrationBar");
    const lives = byId("infiltrationLives");
    const score = byId("infiltrationScore");
    const message = byId("infiltrationMessage");
    const texts = TEXTES.qg.infiltration;

    let frame = 0;
    let timer = null;
    let last = null;
    let touch = null;
    let state = fresh();
    let running = false;

    function fresh() {
        return {
            time: 0, run: 0, lane: 1, x: 1, jump: 0, slide: 0, safe: 0,
            rows: [], kibbles: [], next: 12, free: 1, kibbleCount: 0,
            lives: LIVES, danger: 0, shouts: []
        };
    }

    // Ça accélère jusqu'au piège : ceux qui perdent avant ne le voient jamais
    const speed = () => Math.min(12 + state.time * 0.3, 24);   // unités par seconde

    function resize() {
        if (!screen.clientWidth) {
            return;
        }

        const ratio = window.devicePixelRatio || 1;

        canvas.width = screen.clientWidth * ratio;
        canvas.height = screen.clientHeight * ratio;
        pen.setTransform(ratio, 0, 0, ratio, 0, 0);
        painter.resize(screen.clientWidth, screen.clientHeight);
        draw();
    }

    new ResizeObserver(resize).observe(screen);

    /* ---------- Fabrication du parcours ---------- */

    function addRow(distance, blocked) {
        state.rows.push({
            d: distance,
            done: false,
            obstacles: blocked.map(([lane, kind]) => ({ lane, kind }))
        });
    }

    /** Une rangée normale : toujours franchissable, avec le temps d'y arriver. */
    function normalRow() {
        const count = state.time > 7 ? 2 : 1;

        // Le passage se déplace d'un couloir au plus
        state.free = Math.max(0, Math.min(LANES - 1, state.free + pick([-1, 0, 1])));

        const others = [...Array(LANES).keys()].filter((lane) => lane !== state.free).sort(() => Math.random() - 0.5);
        const blocked = others.slice(0, count).map((lane) => [lane, pick(state.time > 3 ? [...TALL, ...TALL, ...LOW, ...HIGH] : TALL)]);

        // Parfois, même le passage demande de sauter ou de glisser. Jamais deux
        // sauts d'affilée : on n'aurait pas le temps de retomber
        const before = state.extra;

        state.extra = null;

        if (state.time > 5 && Math.random() < Math.min(0.65, 0.2 + state.time * 0.012)) {
            state.extra = pick(before === LOW[0] ? HIGH : [...LOW, ...HIGH]);
            blocked.push([state.free, state.extra]);
        }

        addRow(state.next, blocked);

        for (let i = 1; i <= 3; i++) {
            state.kibbles.push({ lane: state.free, d: state.next + i * 1.3 });
        }

        // Les rangées se rapprochent aussi : de 1 s à 0,42 s d'écart
        state.next += speed() * Math.max(0.42, 1.05 - state.time * 0.017);
    }

    /** Le piège : passage tout à un bord, puis aussitôt tout à l'autre. */
    function trap() {
        const first = state.free < LANES / 2 ? 0 : LANES - 1;
        const second = LANES - 1 - first;
        const onlyFree = (free) => [...Array(LANES).keys()].filter((lane) => lane !== free).map((lane) => [lane, pick(TALL)]);
        const gap = speed() * TRAP_GAP + REACH * 2;

        addRow(state.next, onlyFree(first));
        addRow(state.next + gap, onlyFree(second));
        state.kibbles.push({ lane: second, d: state.next + gap + 1.4 });
        state.free = second;
        state.next += gap + speed() * (SAFE_TIME + 0.3);
    }

    function fill() {
        while (state.next < FAR) {
            if (state.time >= TRAP_AT) {
                trap();
            } else {
                normalRow();
            }
        }
    }

    /* ---------- Simulation ---------- */

    function shout(text) {
        state.shouts.push({ text, x: state.x, age: 0 });
    }

    function hit() {
        state.lives--;
        state.safe = SAFE_TIME;
        state.danger = 1;
        showHud();
        restartAnimation(screen, "is-hit");

        if (state.lives <= 0) {
            lose();
        } else {
            shout(pick(texts.chocs));
        }
    }

    function update(dt) {
        const advance = speed() * dt;
        const airborne = state.jump > JUMP_TIME * 0.12 && state.jump < JUMP_TIME * 0.92;

        state.time += dt;
        state.run += advance;
        state.next -= advance;
        state.jump = Math.max(0, state.jump - dt);
        state.slide = Math.max(0, state.slide - dt);
        state.safe = Math.max(0, state.safe - dt);
        state.danger = Math.max(0, state.danger - dt * 0.45);
        state.x += Math.sign(state.lane - state.x) * Math.min(Math.abs(state.lane - state.x), LANE_SPEED * dt);

        const current = Math.round(state.x);

        state.rows.forEach(function(row) {
            row.d -= advance;

            if (row.done || Math.abs(row.d) > REACH || state.safe > 0) {
                return;
            }

            const there = row.obstacles.find((obstacle) => obstacle.lane === current);

            if (there && !(airborne && LOW.includes(there.kind)) && !(state.slide > 0 && HIGH.includes(there.kind))) {
                row.done = true;
                hit();
            }
        });

        state.kibbles.forEach(function(kibble) {
            kibble.d -= advance;

            if (!kibble.taken && Math.abs(kibble.d) < 0.5 && kibble.lane === current) {
                kibble.taken = true;
                state.kibbleCount++;
                showHud();
            }
        });

        state.shouts.forEach((word) => word.age += dt * 1.2);
        state.shouts = state.shouts.filter((word) => word.age < 1);
        state.rows = state.rows.filter((row) => row.d > -4);
        state.kibbles = state.kibbles.filter((kibble) => kibble.d > -3 && !kibble.taken);
        fill();
    }

    function draw() {
        painter.corridor(state.run);

        // Du plus loin au plus près, avec le joueur à sa place dans la pile
        const things = [
            ...state.rows.flatMap((row) => row.obstacles.map((o) => ({ d: row.d, paint: () => painter.obstacle(o.kind, o.lane, row.d, state.time) }))),
            ...state.kibbles.map((k) => ({ d: k.d, paint: () => painter.kibble(k.lane, k.d, state.time) })),
            {
                d: -0.3,
                paint: () => painter.hero({
                    x: state.x,
                    up: state.jump > 0 ? Math.sin(Math.PI * (1 - state.jump / JUMP_TIME)) * 1.5 : 0,
                    sliding: state.slide > 0,
                    blink: state.safe > 0 && Math.floor(state.safe * 10) % 2 === 1
                }, state.time)
            }
        ];

        things.filter((thing) => thing.d < FAR && thing.d > -3.5)
            .sort((a, b) => b.d - a.d)
            .forEach((thing) => thing.paint());

        state.shouts.forEach((word) => painter.shout(word.text, word.x, word.age));
        painter.chaser(Math.min(1, state.danger * 1.6), state.time);
    }

    function showHud() {
        const left = Math.max(0, state.lives);

        lives.textContent = "♥".repeat(left) + "♡".repeat(LIVES - left);
        score.textContent = "● " + state.kibbleCount;
        bar.style.width = Math.min(99, state.time * PERCENT_PER_S).toFixed(1) + "%";
    }

    function tick(now) {
        let elapsed = last === null ? 0 : Math.min((now - last) / 1000, 0.05);

        last = now;

        while (running && elapsed > 0) {
            update(Math.min(STEP, elapsed));
            elapsed -= STEP;
        }

        if (running) {
            showHud();
        }

        draw();

        if (running) {
            frame = requestAnimationFrame(tick);
        }
    }

    function start() {
        intro.hidden = true;
        hud.hidden = false;
        message.textContent = "";
        running = true;
        last = null;
        fill();
        screen.focus();
        frame = requestAnimationFrame(tick);
    }

    function lose() {
        running = false;
        state.danger = 1;
        message.textContent = t("qg.infiltration.repere");
        screen.classList.add("is-caught");
        timer = setTimeout(onCaught, 2200);
    }

    /* ---------- Commandes ---------- */

    function act(action) {
        if (!running) {
            return;
        }

        if (action === "left" || action === "right") {
            state.lane = Math.max(0, Math.min(LANES - 1, state.lane + (action === "left" ? -1 : 1)));
        } else if (action === "jump" && state.jump === 0) {
            state.jump = JUMP_TIME;
            state.slide = 0;
        } else if (action === "slide") {
            state.slide = SLIDE_TIME;
            state.jump = 0;
        }
    }

    byId("infiltrationStart").addEventListener("click", start);

    // Glisser le doigt (ou la souris) dans une direction ; un simple toucher
    // déplace vers le côté touché
    screen.addEventListener("pointerdown", function(event) {
        touch = running ? { x: event.clientX, y: event.clientY } : null;
    });

    screen.addEventListener("pointermove", function(event) {
        if (!touch) {
            return;
        }

        const dx = event.clientX - touch.x;
        const dy = event.clientY - touch.y;

        if (Math.max(Math.abs(dx), Math.abs(dy)) > 30) {
            act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "slide" : "jump"));
            touch = null;
        }
    });

    screen.addEventListener("pointerup", function(event) {
        if (touch) {
            const box = screen.getBoundingClientRect();

            act(event.clientX < box.left + box.width / 2 ? "left" : "right");
            touch = null;
        }
    });

    document.addEventListener("keydown", function(event) {
        if (running && KEYS[event.code]) {
            event.preventDefault();

            if (!event.repeat) {
                act(KEYS[event.code]);
            }
        }
    });

    function reset() {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        running = false;
        touch = null;
        state = fresh();
        intro.hidden = false;
        hud.hidden = true;
        message.textContent = "";
        screen.classList.remove("is-hit", "is-caught");
        showHud();
    }

    function open() {
        reset();
        screen.classList.add("visible");
        resize();
        byId("infiltrationStart").focus();
    }

    function close() {
        reset();
        screen.classList.remove("visible");
    }

    return { open, close };
}
