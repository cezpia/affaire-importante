/**
 * Carte : les trajets du jeu (appartement -> parc, parc -> bibliothèque, puis bibliothèque -> cinéma).
 *
 * La carte (SVG) couvre tout l'écran et son cadrage s'adapte au format de
 * l'écran (téléphone, portrait ou paysage) pour toujours montrer le trajet.
 * Le point bleu suit le trajet pendant ROUTE_DURATION_MS (vitesse en cloche),
 * puis le message d'arrivée apparaît.
 */

import { byId } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { drawMap } from "./mapDrawing.js";
import { ROUTE_DURATION_MS, TRIPS, VIEW_MIN_HEIGHT, VIEW_MIN_WIDTH } from "./mapData.js";

// Vitesse en cloche : lent au départ et à l'arrivée, plus rapide au milieu
function smoothstep(x) {
    return x * x * (3 - 2 * x);
}

/**
 * @param {object} options
 * @param {() => void} options.onEnterPark Appelé au clic sur "Entrer dans le parc".
 * @param {() => void} options.onEnterLibrary Appelé au clic sur "Entrer dans la bibliothèque".
 * @param {() => void} options.onEnterCinema Appelé au clic sur "Entrer au cinéma".
 *
 * `open(nom)` : nom d'un trajet de TRIPS ("parc" par défaut).
 */
export function createMapScene({ onEnterPark, onEnterLibrary, onEnterCinema }) {
    const screen = byId("mapScreen");
    const svg = byId("mapSvg");
    const arrival = byId("mapArrival");
    const enterButton = byId("mapButton");

    const search = screen.querySelector(".map-search");

    // Ce qui change d'un trajet à l'autre (textes dans TEXTES.carte)
    const destinations = {
        parc: { onEnter: onEnterPark, button: "bouton", search: "recherche", aria: "aria" },
        bibliotheque: { onEnter: onEnterLibrary, button: "boutonBibliotheque", search: "bibliotheque", aria: "ariaBibliotheque" },
        cinema: { onEnter: onEnterCinema, button: "boutonCinema", search: "cinema", aria: "ariaCinema" }
    };

    let trip = TRIPS.parc;
    let destination = destinations.parc;
    let route = null;
    let strokesToReveal = [];
    let dot = null;

    let frameId = null;

    /* ---------- Cadrage selon l'écran ----------
       Montre toujours le trajet entier, même sur un écran étroit.
       --k = nombre d'unités de dessin par pixel : les textes, pins et traits
       gardent ainsi une taille lisible à l'écran. */

    function fitView() {
        const screenWidth = svg.clientWidth;
        const screenHeight = svg.clientHeight;

        // Écran caché : on recalculera à l'affichage
        if (!screenWidth || !screenHeight) {
            return;
        }

        const ratio = screenWidth / screenHeight;
        const viewWidth = Math.max(VIEW_MIN_WIDTH, VIEW_MIN_HEIGHT * ratio);
        const viewHeight = viewWidth / ratio;

        svg.setAttribute("viewBox", [
            trip.center.x - viewWidth / 2,
            trip.center.y - viewHeight / 2,
            viewWidth,
            viewHeight
        ].join(" "));

        const k = viewWidth / screenWidth;

        svg.style.setProperty("--k", k);

        svg.querySelectorAll(".map-scale").forEach(function(group) {
            group.setAttribute("transform", "scale(" + k + ")");
        });
    }

    new ResizeObserver(fitView).observe(svg);

    /* ---------- Animation ---------- */

    function showArrival() {
        arrival.classList.add("visible");
        enterButton.focus();
    }

    function open(name = "parc") {
        trip = TRIPS[name];
        destination = destinations[name];

        search.textContent = t("carte." + destination.search);
        enterButton.textContent = t("carte." + destination.button);
        svg.setAttribute("aria-label", t("carte." + destination.aria));

        drawMap(svg, trip);
        route = svg.querySelector("#mapRoute");
        strokesToReveal = svg.querySelectorAll(".map-route");
        dot = svg.querySelector("#mapDot");

        screen.classList.add("visible");
        arrival.classList.remove("visible");
        fitView();

        // Le trajet est "caché" au départ, puis se révèle en suivant le point
        const length = route.getTotalLength();

        strokesToReveal.forEach(function(stroke) {
            stroke.style.strokeDasharray = String(length);
            stroke.style.strokeDashoffset = String(length);
        });

        let start = null;

        function animate(timestamp) {
            if (start === null) {
                start = timestamp;
            }

            const time = Math.min((timestamp - start) / ROUTE_DURATION_MS, 1);
            const progress = smoothstep(time);
            const position = route.getPointAtLength(length * progress);

            strokesToReveal.forEach(function(stroke) {
                stroke.style.strokeDashoffset = String(length * (1 - progress));
            });

            dot.setAttribute("transform", "translate(" + position.x + " " + position.y + ")");

            if (time < 1) {
                frameId = requestAnimationFrame(animate);
            } else {
                frameId = null;
                showArrival();
            }
        }

        cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(animate);
    }

    function close() {
        cancelAnimationFrame(frameId);
        frameId = null;
        screen.classList.remove("visible");
    }

    enterButton.addEventListener("click", function() {
        destination.onEnter();
    });

    return { open, close };
}
