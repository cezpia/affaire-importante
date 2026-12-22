/**
 * Vent dans le parc : durée des traits de vent selon la largeur de l'écran,
 * et feuilles animées en JavaScript.
 *
 * Chaque feuille suit sa propre sinusoïde : y = A·sin(2πx/λ + φ), à vitesse
 * constante le long de la courbe : là où la courbe monte ou descend fort, la
 * feuille avance un peu moins vite horizontalement. Les positions sont en
 * fractions du parc (0 à 1), donc elles restent justes au redimensionnement.
 */

const AMPLITUDE = 0.035;        // amplitude de la sinusoïde, en fraction de la largeur
const MAX_FRAME_SECONDS = 0.05; // plafond du temps entre deux images (évite les sauts)

function randomBetween(min, max) {
    return min + Math.random() * (max - min);
}

/**
 * @param {HTMLElement} screen L'écran du parc (conteneur des feuilles).
 */
export function createWind(screen) {
    const leaves = [];

    let leafSpeed = 0;      // pixels par seconde
    let lastTimestamp = null;
    let frameId = null;

    /* Sur grand écran (≈ 1333 de large) : traits 6 s.
       Sur téléphone (≈ 412 de large) : traits ≈ 3,2 s. */
    function adjust() {
        const width = screen.clientWidth;

        // Parc caché (largeur nulle) : on recalculera à l'affichage
        if (!width) {
            return;
        }

        const streakDuration = 1.9 + 0.00315 * width;   // secondes
        const leafDuration = 2.93 + 0.0038 * width;     // secondes

        screen.style.setProperty("--streak-duration", streakDuration.toFixed(2) + "s");

        // Une feuille traverse le parc (de -5 % à 105 %) en leafDuration secondes
        leafSpeed = (width * 1.1) / leafDuration;
    }

    new ResizeObserver(adjust).observe(screen);

    function createLeaves() {
        leaves.length = 0;

        const elements = screen.querySelectorAll(".park-leaf");

        elements.forEach(function(element, k) {
            leaves.push({
                element,
                x: -0.05 + k * (1.1 / elements.length),     // répartition régulière dans le temps
                height: randomBetween(0.2, 0.8),            // ligne moyenne de la sinusoïde (fraction de la hauteur)
                wavelength: randomBetween(0.35, 0.6),       // fraction de la largeur : propre à chaque feuille
                phase: randomBetween(0, 2 * Math.PI),
                angle: randomBetween(0, 360),
                spin: (Math.random() < 0.5 ? -1 : 1) * randomBetween(120, 240)  // degrés/s
            });
        });
    }

    // Remet une feuille à gauche, avec une autre sinusoïde
    function restartLeaf(leaf) {
        leaf.x = -0.05;
        leaf.height = randomBetween(0.2, 0.8);
        leaf.wavelength = randomBetween(0.35, 0.6);
        leaf.phase = randomBetween(0, 2 * Math.PI);
    }

    function animate(timestamp) {
        // Le parc n'est plus affiché : la boucle s'arrête
        if (!screen.classList.contains("visible")) {
            lastTimestamp = null;
            frameId = null;
            return;
        }

        if (lastTimestamp === null) {
            lastTimestamp = timestamp;
        }

        const dt = Math.min((timestamp - lastTimestamp) / 1000, MAX_FRAME_SECONDS);
        lastTimestamp = timestamp;

        const width = screen.clientWidth;
        const height = screen.clientHeight;

        if (width && height) {
            const amplitude = AMPLITUDE * width;    // en pixels

            leaves.forEach(function(leaf) {
                const wavelength = leaf.wavelength * width;
                const waveAngle = 2 * Math.PI * (leaf.x * width) / wavelength + leaf.phase;

                // Pente de la sinusoïde à cet endroit (dY/dX)
                const slope = amplitude * (2 * Math.PI / wavelength) * Math.cos(waveAngle);

                // Vitesse horizontale réduite là où la courbe est raide :
                // la vitesse le long de la courbe reste égale à leafSpeed
                const speedX = leafSpeed / Math.sqrt(1 + slope * slope);

                leaf.x += speedX * dt / width;
                leaf.angle += leaf.spin * dt;

                // Feuille sortie du parc : elle revient à gauche
                if (leaf.x > 1.05) {
                    restartLeaf(leaf);
                }

                const xPixels = leaf.x * width;
                const newWaveAngle = 2 * Math.PI * xPixels / (leaf.wavelength * width) + leaf.phase;
                const yPixels = leaf.height * height + amplitude * Math.sin(newWaveAngle);

                // Fondu en entrée et en sortie
                const progress = (leaf.x + 0.05) / 1.1;
                const opacity = Math.max(0, Math.min(1, progress / 0.1, (1 - progress) / 0.1));

                leaf.element.style.left = xPixels + "px";
                leaf.element.style.top = yPixels + "px";
                leaf.element.style.opacity = opacity;
                leaf.element.style.transform = "rotate(" + leaf.angle + "deg)";
            });
        }

        frameId = requestAnimationFrame(animate);
    }

    /** À appeler quand l'écran du parc vient d'être affiché. */
    function start() {
        adjust();
        createLeaves();
        lastTimestamp = null;

        if (frameId === null) {
            frameId = requestAnimationFrame(animate);
        }
    }

    return { start };
}
