/**
 * Point d'entrée du jeu.
 *
 * Ce fichier ne contient aucune logique de jeu : il crée chaque scène et
 * décrit l'enchaînement. Chaque scène expose `open()` / `close()` et reçoit
 * en paramètre ce qu'elle doit appeler quand elle est terminée. Tous les
 * changements de scène passent par `go(étape)`, qui ferme la scène en cours,
 * sauvegarde l'étape et ouvre la suivante.
 *
 *   intro -> transition -> appartement -> connexion -> PC -> carte -> parc -> fouille de la poubelle -> puzzle -> Judy -> carte -> bibliothèque -> étagère du décodage -> message décodé -> carte (trajet "cinema") -> cinéma (les Albert) -> hall des salles -> salle 3 -> escalier -> station abandonnée -> salle de contrôle -> métro à quai -> trajet en métro (hamster contrôleur) -> QG -> écran de fin
 */

import { applyTexts } from "./core/i18n.js";
import { clearSave, loadSave, restartSave, saveFlag, saveStep } from "./core/save.js";
import { initScale } from "./core/scale.js";
import { initSnow } from "./core/snow.js";
import { createApartmentScene } from "./scenes/apartment.js";
import { createChaptersScene } from "./scenes/chapters.js";
import { createCinemaScene } from "./scenes/cinema.js";
import { createControlScene } from "./scenes/metro/control.js";
import { createRideScene } from "./scenes/metro/ride.js";
import { createCaptureScene } from "./scenes/hq/capture.js";
import { createEndScene } from "./scenes/hq/end.js";
import { createInfiltrationScene } from "./scenes/hq/infiltration.js";
import { createOfficeScene } from "./scenes/hq/office.js";
import { createStairsScene } from "./scenes/metro/stairs.js";
import { createStationScene } from "./scenes/metro/station.js";
import { createDecodedScene } from "./scenes/decoded.js";
import { createHallScene } from "./scenes/hall.js";
import { createIntroScene } from "./scenes/intro.js";
import { createJudyScene } from "./scenes/judy.js";
import { createLibraryScene } from "./scenes/library.js";
import { createLoadingScene } from "./scenes/loading.js";
import { createMapScene } from "./scenes/map/map.js";
import { createParkScene } from "./scenes/park/park.js";
import { createPcScene } from "./scenes/pc/index.js";
import { createPuzzleScene } from "./scenes/puzzle.js";
import { createResumeScene } from "./scenes/resume.js";
import { createShelfScene } from "./scenes/shelf.js";
import { createTheaterScene } from "./scenes/theater.js";
import { createTransitionScene } from "./scenes/transition.js";
import { createTrashSearchScene } from "./scenes/trashSearch.js";

// Les textes d'abord : les scènes lisent le DOM déjà rempli.
applyTexts();
initSnow();
initScale();

const intro = createIntroScene({ onFinish: () => go("transition") });
const transition = createTransitionScene({ onContinue: () => go("appartement") });
const apartment = createApartmentScene({ onUnlock: () => go("connexion") });
const loading = createLoadingScene({ onDone: () => go("pc") });
const pc = createPcScene({ onLeave: () => go("city"), onProgress: saveFlag });
const map = createMapScene({
    onEnterPark: () => go("parc"),
    onEnterLibrary: () => go("biblio"),
    onEnterCinema: () => go("cinema")
});
const park = createParkScene({ onFinish: () => go("fouille") });
const trashSearch = createTrashSearchScene({ onDone: () => go("puzzle") });
const puzzle = createPuzzleScene({ onSolved: () => go("judy") });
const judy = createJudyScene({ onFinish: () => go("carte-biblio") });
const library = createLibraryScene({ onFound: () => go("etagere") });
const shelf = createShelfScene({ onSolved: () => go("decode") });
const decoded = createDecodedScene({ onFinish: () => go("carte-cinema") });
const cinema = createCinemaScene({ onFinish: () => go("hall") });
const hall = createHallScene({ onEnterRoom: () => go("salle") });
const theater = createTheaterScene({ onExit: () => go("escalier") });
const stairs = createStairsScene({ onDone: () => go("metro") });
const station = createStationScene({
    onDoorForced: () => go("controle"),
    onBoard: () => go("rame")
});
const control = createControlScene({
    onSolved: () => remember("quai"),   // la rame est appelée, même sans être sorti
    onLeave: () => go("quai")
});
const ride = createRideScene({ onExit: () => go("infiltration") });
const infiltration = createInfiltrationScene({ onCaught: () => go("capture") });
const capture = createCaptureScene({ onArrived: () => go("bureau") });
const office = createOfficeScene({
    onChoice: () => remember("choix"),
    onEnd: ({ joined, name }) => go(joined ? "recrue" : "elimine", { name })
});
const end = createEndScene({
    onBackToChoice: () => go("choix"),
    onChapters: () => chapters.open({ chapters: chapterList(), onPick: reloadAt })
});

/* ---------- Les étapes : la scène de chacune et la façon de l'ouvrir ---------- */

const step = (scene, open = () => scene.open()) => ({ scene, open });

const STEPS = {
    intro: step(intro),
    transition: step(transition),
    appartement: step(apartment),
    connexion: step(loading),
    pc: step(pc),
    city: step(map, () => map.open("parc")),
    parc: step(park),
    fouille: step(trashSearch),
    puzzle: step(puzzle),
    judy: step(judy),
    "carte-biblio": step(map, () => map.open("bibliotheque")),
    biblio: step(library),
    etagere: step(shelf),
    decode: step(decoded),
    "carte-cinema": step(map, () => map.open("cinema")),
    cinema: step(cinema),
    hall: step(hall),
    salle: step(theater),
    escalier: step(stairs),
    metro: step(station),
    controle: step(control),
    quai: step(station, () => station.open({ arrived: true })),
    rame: step(ride),
    infiltration: step(infiltration),
    capture: step(capture),
    bureau: step(office),
    choix: step(office, () => office.open({ atChoice: true })),
    recrue: step(end, ({ name }) => end.open({ joined: true, name })),
    elimine: step(end, () => end.open({ joined: false }))
};

/* ---------- Les chapitres : rejouables une fois atteints ---------- */

// Dans l'ordre de l'histoire ; on rejoue un chapitre depuis sa première étape
const CHAPTERS = [
    { id: "intro", steps: ["intro", "transition"] },
    { id: "appartement", steps: ["appartement"] },
    { id: "pc", steps: ["connexion", "pc"] },
    { id: "parc", steps: ["city", "parc", "fouille", "puzzle", "judy"] },
    { id: "bibliotheque", steps: ["carte-biblio", "biblio", "etagere", "decode"] },
    { id: "cinema", steps: ["carte-cinema", "cinema", "hall", "salle"] },
    { id: "metro", steps: ["escalier", "metro", "controle", "quai", "rame"] },
    { id: "qg", steps: ["infiltration", "capture"] },
    { id: "direction", steps: ["bureau", "choix", "recrue", "elimine"] }
];

const chapterOf = (id) => Math.max(0, CHAPTERS.findIndex((chapter) => chapter.steps.includes(id)));

/** Sauvegarde une étape atteinte. */
function remember(id, data = {}) {
    saveStep(id, { ...data, chapter: chapterOf(id) });
}

/** Où en est la partie sauvegardée. */
function progress() {
    const saved = loadSave();
    const current = saved ? chapterOf(saved.step) : 0;
    const reached = saved ? Math.max(saved.reached, current) : 0;

    return {
        current,
        chapter: CHAPTERS[current].id,
        unlocked: reached + 1,
        total: CHAPTERS.length,
        finished: ["recrue", "elimine"].includes(saved?.step)
    };
}

function chapterList() {
    const { current, unlocked } = progress();

    return CHAPTERS.map((chapter, index) => ({
        id: chapter.id,
        step: chapter.steps[0],
        unlocked: index < unlocked,
        current: index === current
    }));
}

/* Rejouer après une partie : on recharge la page pour que toutes les scènes
   repartent à neuf (puzzles, captcha…), sans reposer la question. */
const JUMP_KEY = "affaire-importante.saut";

function reloadAt(id) {
    restartSave(id);

    try {
        sessionStorage.setItem(JUMP_KEY, id);
    } catch (error) {
        // sans stockage, la page rechargée repart de l'introduction
    }

    window.location.reload();
}

function takeJump() {
    try {
        const id = sessionStorage.getItem(JUMP_KEY);

        sessionStorage.removeItem(JUMP_KEY);
        return STEPS[id] ? id : null;
    } catch (error) {
        return null;
    }
}

let current = null;   // la scène affichée

/** Passe à une étape : ferme la scène en cours, sauvegarde, ouvre la suivante. */
function go(id, data = {}) {
    const next = STEPS[id];

    resume.close();
    chapters.close();

    if (current) {
        current.close();
    } else if (id !== "intro") {
        intro.skip();   // reprise en cours de route : le commissariat s'efface
    }

    current = next.scene;
    remember(id, data);
    next.open(data);
}

/* ---------- Démarrage : première visite ou reprise ---------- */

const resume = createResumeScene({
    getProgress: progress,
    onContinue() {
        const saved = loadSave();

        if (!saved || !STEPS[saved.step]) {
            go("intro");   // sauvegarde effacée entre-temps ou étape inconnue
            return;
        }

        pc.restore(saved.flags);
        go(saved.step, { name: saved.name });
    },
    onChapters() {
        resume.close();
        chapters.open({
            chapters: chapterList(),
            onPick(id) {
                restartSave(id);   // rien n'a encore été joué : inutile de recharger
                go(id);
            },
            onBack: resume.open
        });
    }
});

// Sauvegarde effacée : la page repart comme à la toute première visite
const chapters = createChaptersScene({
    onErase() {
        clearSave();
        window.location.reload();
    }
});

// Outils locaux facultatifs : le dossier dev/ n'est pas versionné, le jeu s'en
// passe. On ne le cherche que depuis cet ordinateur ou le réseau de la maison :
// en ligne il n'existe pas, et le demander afficherait une erreur dans la console.
const LOCAL_HOSTS = /^(localhost|127\.0\.0\.1|\[::1\]|10\..*|192\.168\..*|172\.(1[6-9]|2\d|3[01])\..*)$/;

if (LOCAL_HOSTS.test(window.location.hostname)) {
    import("./dev/devtools.js").then(
        (dev) => dev.installDevTools({ go, scenes: { intro, transition, apartment, loading, pc, map, park, trashSearch, puzzle, judy, library, shelf, decoded, cinema, hall, theater, stairs, station, control, ride, infiltration, capture, office, end, resume, chapters } }),
        () => {}
    );
}

const jump = takeJump();

if (jump) {
    go(jump);
    resume.cover();
} else if (loadSave()) {
    resume.open();
} else {
    go("intro");
}
