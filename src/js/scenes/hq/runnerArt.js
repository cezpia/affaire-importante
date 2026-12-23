/**
 * Dessin de la course dans le QG (canvas), en fausse 3D.
 *
 * Repère : `x` en couloirs (0 à 2), `d` la distance devant le joueur (0 = à sa
 * hauteur), `up` la hauteur au-dessus du sol. Les longueurs sont en « unités
 * monde » : un couloir en fait LANE de large.
 */

export const LANES = 3;

const LANE = 1.5;
const HALF = LANES * LANE / 2;
const WALL = HALF + 0.55;
const CEILING = 4.6;
const CAMERA = 5.5;     // recul de la caméra derrière le joueur
const EYE = 3.4;        // hauteur de la caméra
export const FAR = 58;

export function createPainter(pen) {
    let width = 0;
    let height = 0;
    let horizon = 0;
    let focal = 0;

    function resize(w, h) {
        width = w;
        height = h;
        // Les trois couloirs tiennent en largeur à la hauteur du joueur
        focal = Math.min(w * CAMERA / (WALL * 2.05), h * 0.5 * CAMERA / EYE);
        // Sur un écran en hauteur, on descend l'horizon pour garder le joueur en bas
        horizon = Math.max(h * 0.34, h * 0.76 - EYE * focal / CAMERA);
    }

    const scale = (d) => focal / Math.max(d + CAMERA, 1.2);
    const px = (wx, d) => width / 2 + wx * scale(d);
    const py = (up, d) => horizon + (EYE - up) * scale(d);
    const laneX = (x) => (x - (LANES - 1) / 2) * LANE;

    function quad(points, color) {
        pen.fillStyle = color;
        pen.beginPath();
        points.forEach(([wx, up, d], i) => pen[i ? "lineTo" : "moveTo"](px(wx, d), py(up, d)));
        pen.closePath();
        pen.fill();
    }

    const floor = (x0, x1, d0, d1, color) => quad([[x0, 0, d0], [x1, 0, d0], [x1, 0, d1], [x0, 0, d1]], color);
    const wall = (side, d0, d1, up0, up1, color) => quad([[side * WALL, up0, d0], [side * WALL, up0, d1], [side * WALL, up1, d1], [side * WALL, up1, d0]], color);

    function oval(x, y, rx, ry, color) {
        pen.fillStyle = color;
        pen.beginPath();
        pen.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
        pen.fill();
    }

    function box(x, y, w, h, color, radius = 0) {
        pen.fillStyle = color;
        pen.beginPath();
        pen.roundRect(x, y, w, h, radius);
        pen.fill();
    }

    function glow(x, y, r, color) {
        const light = pen.createRadialGradient(x, y, 0, x, y, r);

        light.addColorStop(0, color);
        light.addColorStop(1, "rgba(0,0,0,0)");
        oval(x, y, r, r, light);
    }

    /* ---------- Le couloir ---------- */

    function corridor(run) {
        const near = -CAMERA + 1.3;

        pen.fillStyle = "#12060c";
        pen.fillRect(0, 0, width, height);
        quad([[-WALL, CEILING, near], [WALL, CEILING, near], [WALL, CEILING, FAR], [-WALL, CEILING, FAR]], "#1c0a13");
        floor(-WALL, WALL, near, FAR, "#2a1a24");

        // Damier, tapis rouge et liserés des couloirs
        for (let d = FAR - (run % 2.4); d > near - 2.4; d -= 2.4) {
            floor(-WALL, -HALF + LANE, d, d + 1.2, "#3a2532");
            floor(HALF - LANE, WALL, d, d + 1.2, "#3a2532");
        }

        floor(-LANE * 0.9 - 0.1, LANE * 0.9 + 0.1, near, FAR, "#d9ac53");
        floor(-LANE * 0.9, LANE * 0.9, near, FAR, "#6e1224");

        for (let d = FAR - (run % 4); d > near - 1; d -= 4) {
            quad([[0, 0, d], [0.45, 0, d + 0.8], [0, 0, d + 1.6], [-0.45, 0, d + 0.8]], "#8d2038");
        }

        [-HALF, -LANE / 2, LANE / 2, HALF].forEach((wx) => floor(wx - 0.025, wx + 0.025, near, FAR, "rgba(255,220,160,0.16)"));

        [-1, 1].forEach(function(side) {
            wall(side, near, FAR, 0, CEILING, "#4a1a2b");
            wall(side, near, FAR, 0, 1.5, "#3f1c14");
            wall(side, near, FAR, 1.5, 1.62, "#d9ac53");
            wall(side, near, FAR, CEILING - 0.18, CEILING, "#d9ac53");
        });

        // Portes, tableaux et appliques qui défilent, du plus loin au plus près
        const step = 9;
        const first = Math.floor((run + FAR) / step);

        for (let n = first; n * step - run > near - 3; n--) {
            const d = n * step - run;

            [-1, 1].forEach(function(side) {
                wall(side, d, d + 2.4, 0, 3, "#1b0c08");
                wall(side, d + 0.2, d + 2.2, 0, 2.8, "#5a2a1c");
                wall(side, d + 0.5, d + 1.9, 1.6, 2.5, "#4a2016");
                wall(side, d + 0.5, d + 1.9, 0.3, 1.3, "#4a2016");
                wall(side, d + 1.85, d + 2.05, 1.35, 1.55, "#e8c76a");

                if ((n + side) % 2 === 0) {
                    wall(side, d + 4.6, d + 7, 2, 3.5, "#d9ac53");
                    wall(side, d + 4.8, d + 6.8, 2.15, 3.35, "#2f4c70");
                    wall(side, d + 5.4, d + 6.2, 2.3, 3, "#d8c9a8");
                }

                const lamp = d + 3.6;

                if (lamp > near) {
                    const s = scale(lamp);

                    glow(px(side * (WALL - 0.15), lamp), py(3.2, lamp), s * 1.3, "rgba(255,222,140,0.5)");
                    oval(px(side * (WALL - 0.15), lamp), py(3.2, lamp), s * 0.1, s * 0.16, "#fff4cc");
                }
            });

            // Lustre au plafond
            if (n % 2 === 0 && d > 0) {
                const s = scale(d);
                const x = px(0, d);
                const y = py(CEILING - 0.6, d);

                glow(x, y, s * 1.6, "rgba(255,226,150,0.35)");
                box(x - s * 0.7, y, s * 1.4, s * 0.08, "#d9ac53");
                box(x - s * 0.02, py(CEILING, d), s * 0.04, y - py(CEILING, d), "#d9ac53");
                [-0.6, -0.2, 0.2, 0.6].forEach((k) => oval(x + k * s, y - s * 0.14, s * 0.05, s * 0.11, "#fff4cc"));
            }
        }

        // La porte du bureau, au fond, qu'on n'atteindra jamais
        const s = scale(FAR);

        box(px(-1.5, FAR), py(3.6, FAR), s * 3, s * 3.6, "#d9ac53");
        box(px(-1.3, FAR), py(3.4, FAR), s * 2.6, s * 3.4, "#4a1f16");
        glow(px(0, FAR), py(2, FAR), s * 9, "rgba(255,200,120,0.25)");
    }

    /* ---------- Obstacles ---------- */

    // Chaque dessin reçoit : x, y (au sol, au centre) et s (pixels par unité).

    /** Une forme libre, en unités autour de (x, y) ; `up` compte vers le haut. */
    function shape(x, y, s, points, color) {
        pen.fillStyle = color;
        pen.beginPath();
        points.forEach(([dx, up], i) => pen[i ? "lineTo" : "moveTo"](x + dx * s, y - up * s));
        pen.closePath();
        pen.fill();
    }

    const shapes = {
        // À éviter : un garde en costume sombre et lunettes noires
        guard(x, y, s) {
            oval(x, y - s * 0.03, s * 0.6, s * 0.12, "rgba(0,0,0,0.45)");
            box(x - s * 0.36, y - s * 0.95, s * 0.3, s * 0.95, "#14121c", s * 0.08);
            box(x + s * 0.06, y - s * 0.95, s * 0.3, s * 0.95, "#14121c", s * 0.08);
            box(x - s * 0.6, y - s * 1.95, s * 1.2, s * 1.12, "#34344e", s * 0.26);
            shape(x, y, s, [[-0.16, 1.95], [0, 1.5], [0.16, 1.95]], "#eae6f2");
            box(x - s * 0.04, y - s * 1.9, s * 0.08, s * 0.4, "#8d1b30");
            box(x - s * 0.28, y - s * 2.55, s * 0.56, s * 0.6, "#d0a084", s * 0.22);
            box(x - s * 0.29, y - s * 2.36, s * 0.58, s * 0.14, "#07070b", s * 0.04);
        },

        // À éviter : un chariot à bagages d'hôtel, arceau doré et valises
        luggage(x, y, s) {
            oval(x, y - s * 0.03, s * 0.75, s * 0.12, "rgba(0,0,0,0.45)");

            pen.strokeStyle = "#f2c14e";
            pen.lineWidth = s * 0.08;
            pen.beginPath();
            pen.moveTo(x - s * 0.62, y - s * 0.3);
            pen.lineTo(x - s * 0.62, y - s * 2.05);
            pen.arc(x, y - s * 2.05, s * 0.62, Math.PI, 0);
            pen.lineTo(x + s * 0.62, y - s * 0.3);
            pen.stroke();

            // Trois valises empilées, avec sangle et poignée
            [[1.08, 0.36, 0.76, "#2f7fd6"], [0.94, 1.12, 0.52, "#e0862f"], [0.7, 1.64, 0.44, "#2e9e6b"]].forEach(function([w, base, h, color]) {
                box(x - w * s / 2, y - (base + h) * s, w * s, h * s, color, s * 0.08);
                box(x - w * s * 0.28, y - (base + h) * s, s * 0.08, h * s, "rgba(0,0,0,0.25)");
                box(x + w * s * 0.2, y - (base + h) * s, s * 0.08, h * s, "rgba(0,0,0,0.25)");
            });
            box(x - s * 0.14, y - s * 2.18, s * 0.28, s * 0.1, "#eae6f2", s * 0.04);

            box(x - s * 0.72, y - s * 0.36, s * 1.44, s * 0.16, "#f2c14e", s * 0.05);
            box(x - s * 0.64, y - s * 0.34, s * 1.28, s * 0.05, "#a81e36");
            [-0.52, 0.52].forEach(function(dx) {
                oval(x + dx * s, y - s * 0.1, s * 0.11, s * 0.11, "#15121a");
                oval(x + dx * s, y - s * 0.1, s * 0.04, s * 0.04, "#c4ccd5");
            });
        },

        // À éviter en glissant : une table de service d'hôtel, on passe dessous
        table(x, y, s) {
            oval(x, y - s * 0.03, s * 0.75, s * 0.1, "rgba(0,0,0,0.3)");

            [-0.66, 0.58].forEach(function(dx) {
                box(x + dx * s, y - s * 1.3, s * 0.08, s * 1.18, "#dfe5ec", s * 0.03);
                oval(x + (dx + 0.04) * s, y - s * 0.09, s * 0.1, s * 0.1, "#15121a");
                oval(x + (dx + 0.04) * s, y - s * 0.09, s * 0.035, s * 0.035, "#c4ccd5");
            });

            // La nappe blanche, courte
            box(x - s * 0.78, y - s * 1.55, s * 1.56, s * 0.4, "#f7f5ef", s * 0.05);
            box(x - s * 0.78, y - s * 1.55, s * 1.56, s * 0.08, "#ffffff", s * 0.03);
            [-0.45, -0.05, 0.35].forEach((dx) => box(x + dx * s, y - s * 1.44, s * 0.05, s * 0.29, "#d6d2c6"));

            // Cloche en argent, assiette couverte et seau à champagne
            pen.fillStyle = "#cfd8e3";
            pen.beginPath();
            pen.arc(x - s * 0.22, y - s * 1.58, s * 0.36, Math.PI, 0);
            pen.fill();
            box(x - s * 0.64, y - s * 1.62, s * 0.84, s * 0.07, "#eef3f8", s * 0.03);
            oval(x - s * 0.22, y - s * 1.97, s * 0.07, s * 0.06, "#f2c14e");
            oval(x - s * 0.36, y - s * 1.77, s * 0.05, s * 0.12, "#ffffff");

            box(x + s * 0.38, y - s * 2.12, s * 0.12, s * 0.35, "#1f6b45", s * 0.05);
            box(x + s * 0.41, y - s * 2.22, s * 0.06, s * 0.12, "#f2c14e");
            box(x + s * 0.28, y - s * 1.88, s * 0.32, s * 0.33, "#aab4bf", s * 0.06);
        },

        // À sauter : l'aspirateur robot de ronde
        vacuum(x, y, s, time) {
            oval(x, y - s * 0.04, s * 0.62, s * 0.14, "rgba(0,0,0,0.45)");
            box(x - s * 0.55, y - s * 0.34, s * 1.1, s * 0.3, "#3b3f4a", s * 0.15);
            oval(x, y - s * 0.34, s * 0.55, s * 0.15, "#5b6070");
            oval(x, y - s * 0.42, s * 0.17, s * 0.09, "#c4162a");
            oval(x + Math.sin(time * 12) * s * 0.3, y - s * 0.18, s * 0.06, s * 0.06, "#7fffd4");
        }
    };

    function obstacle(kind, lane, d, time) {
        shapes[kind](px(laneX(lane), d), py(0, d), scale(d), time);
    }

    /** Une croquette dorée à ramasser. */
    function kibble(lane, d, time) {
        const s = scale(d);
        const x = px(laneX(lane), d);
        const y = py(0.7 + Math.sin(time * 6 + d) * 0.08, d);

        glow(x, y, s * 0.5, "rgba(255,214,107,0.6)");
        oval(x, y, s * 0.2 * (0.35 + Math.abs(Math.sin(time * 4 + d * 0.4))), s * 0.2, "#ffd66b");
        oval(x, y, s * 0.07, s * 0.07, "#a86f1e");
    }

    /* ---------- Toi : une silhouette anonyme, vue de dos ---------- */

    function hero({ x, up, sliding, blink }, time) {
        const s = scale(0);
        const cx = px(laneX(x), 0);
        const ground = py(0, 0);
        const y = py(up, 0);
        const stride = Math.sin(time * 16);

        oval(cx, ground, s * 0.48 / (1 + up * 0.5), s * 0.1 / (1 + up * 0.5), "rgba(0,0,0,0.5)");

        if (blink) {
            return;
        }

        glow(cx, y - s * (sliding ? 0.4 : 1), s * 1.1, "rgba(130,190,255,0.12)");

        if (sliding) {
            box(cx - s * 0.5, y - s * 0.55, s, s * 0.48, "#16121f", s * 0.22);
            oval(cx, y - s * 0.68, s * 0.27, s * 0.25, "#1d1828");
            return;
        }

        const top = y - (up > 0 ? 0 : Math.abs(stride) * s * 0.07);

        box(cx - s * 0.28, top - s * 0.55, s * 0.2, s * (0.55 - Math.max(0, stride) * 0.22), "#0c0a12", s * 0.1);
        box(cx + s * 0.08, top - s * 0.55, s * 0.2, s * (0.55 - Math.max(0, -stride) * 0.22), "#0c0a12", s * 0.1);
        box(cx - s * 0.36, top - s * 1.35, s * 0.72, s * 0.9, "#16121f", s * 0.3);
        oval(cx, top - s * 1.66, s * 0.29, s * 0.29, "#1d1828");
    }

    /** Cezpia qui se rapproche dans ton dos après un faux pas. */
    function chaser(amount, time) {
        if (amount <= 0) {
            return;
        }

        const s = scale(-1.6);
        const x = width / 2 + Math.sin(time * 5) * s * 0.2;
        const y = height + s * (2.7 - 0.9 * amount) + Math.abs(Math.sin(time * 14)) * s * 0.1;

        box(x - s * 1.1, y - s * 1.6, s * 2.2, s * 2, "#1e1b2b", s * 0.5);
        oval(x, y - s * 2.05, s * 0.62, s * 0.6, "#c4957a");
        oval(x, y - s * 2.45, s * 0.66, s * 0.32, "#241a18");
        box(x - s * 0.5, y - s * 2.2, s, s * 0.2, "#07070b", s * 0.08);
        box(x - s * 1.5, y - s * 1.3, s * 0.45, s * 0.45, "#b98a6c", s * 0.2);
        box(x + s * 1.05, y - s * 1.3, s * 0.45, s * 0.45, "#b98a6c", s * 0.2);
    }

    /** Petit mot qui monte au-dessus du joueur. */
    function shout(text, x, age) {
        pen.globalAlpha = Math.max(0, 1 - age);
        pen.font = `700 ${Math.round(scale(0) * 0.42)}px "Courier Prime", monospace`;
        pen.textAlign = "center";
        pen.fillStyle = "#000";
        pen.fillText(text, px(laneX(x), 0) + 2, py(2.5 + age, 0) + 2);
        pen.fillStyle = "#fff0bd";
        pen.fillText(text, px(laneX(x), 0), py(2.5 + age, 0));
        pen.globalAlpha = 1;
    }

    return { resize, corridor, obstacle, kibble, hero, chaser, shout };
}
