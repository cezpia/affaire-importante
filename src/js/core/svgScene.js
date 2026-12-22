/**
 * Décors dessinés en SVG à la forme exacte de l'écran, avec une petite
 * projection en perspective.
 *
 * Le décor fait toujours 1000 de haut ; sa largeur suit la forme de l'écran
 * (environ 460 sur téléphone, 1330 à 2000 sur PC). Il est redessiné quand
 * l'écran change de taille : rien n'est jamais rogné ni déformé.
 */

export const SCENE_HEIGHT = 1000;

/**
 * @param {HTMLElement} screen Écran à observer.
 * @param {SVGSVGElement} svg Dessin à l'intérieur.
 * @param {(width: number, height: number) => string} draw Renvoie le contenu SVG.
 * @returns {{ redraw: () => void, width: number }}
 */
export function fitSvg(screen, svg, draw) {
    const scene = {
        width: 0,
        redraw() {
            if (!screen.clientWidth || !screen.clientHeight) {
                return;   // écran masqué : rien à mesurer
            }

            scene.width = SCENE_HEIGHT * screen.clientWidth / screen.clientHeight;
            svg.setAttribute("viewBox", `0 0 ${scene.width} ${SCENE_HEIGHT}`);
            svg.innerHTML = draw(scene.width, SCENE_HEIGHT);   // contenu fixe du jeu
        }
    };

    new ResizeObserver(scene.redraw).observe(screen);

    return scene;
}

/**
 * Caméra : x vers la droite, y vers le bas (0 = hauteur des yeux), z vers le fond.
 * @returns {(x: number, y: number, z: number) => [number, number]}
 */
export function camera({ vx, vy, f, cy = 0, cz = 0 }) {
    return function(x, y, z) {
        const depth = Math.max(z - cz, 0.35);

        return [vx + f * x / depth, vy + f * (y - cy) / depth];
    };
}

const points = (list) => list.map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1)).join(" ");

export function polygon(list, fill, extra = "") {
    return `<polygon points="${points(list)}" fill="${fill}" ${extra}/>`;
}

export function line(from, to, stroke, width, extra = "") {
    return `<path d="M${points([from])}L${points([to])}" stroke="${stroke}" stroke-width="${width.toFixed(1)}" ${extra}/>`;
}

/** Anime une valeur de 0 à 1 pendant `ms`. Renvoie une fonction d'annulation. */
export function tween(ms, step, done) {
    let frame = 0;
    let start = null;

    function tick(now) {
        start ??= now;

        const k = Math.min((now - start) / ms, 1);

        step(k);

        if (k < 1) {
            frame = requestAnimationFrame(tick);
        } else if (done) {
            done();
        }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
}
