/**
 * Point d'entrée du jeu.
 *
 * Ce fichier ne contient aucune logique de jeu : il crée chaque scène et
 * décrit l'enchaînement. Chaque scène expose `open()` / `close()` et reçoit
 * en paramètre ce qu'elle doit appeler quand elle est terminée.
 *
 *   intro -> transition -> appartement -> connexion -> PC -> carte -> parc -> fouille de la poubelle -> puzzle -> Judy -> carte -> bibliothèque -> étagère du décodage -> message décodé -> carte (trajet "cinema") -> cinéma (les Albert) -> hall des salles -> salle 3 -> escalier -> station abandonnée -> salle de contrôle -> métro à quai -> trajet en métro (hamster contrôleur) -> QG -> écran de fin
 */

import { applyTexts } from "./core/i18n.js";
import { initScale } from "./core/scale.js";
import { initSnow } from "./core/snow.js";
import { createApartmentScene } from "./scenes/apartment.js";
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
import { createShelfScene } from "./scenes/shelf.js";
import { createTheaterScene } from "./scenes/theater.js";
import { createTransitionScene } from "./scenes/transition.js";
import { createTrashSearchScene } from "./scenes/trashSearch.js";

// Les textes d'abord : les scènes lisent le DOM déjà rempli.
applyTexts();
initSnow();
initScale();

// Les scènes sont créées de la dernière à la première : chacune a besoin
// de la suivante pour savoir où aller quand elle se termine.

// PLACEHOLDER de développement : à remplacer par la vraie suite de l'histoire
const control = createControlScene({
    onLeave() {
        control.close();
        station.open({ arrived: true });
    }
});

const end = createEndScene({
    onBackToChoice() {
        end.close();
        office.open({ atChoice: true });
    }
});

const office = createOfficeScene({
    onEnd(result) {
        office.close();
        end.open(result);
    }
});

const capture = createCaptureScene({
    onArrived() {
        capture.close();
        office.open();
    }
});

const infiltration = createInfiltrationScene({
    onCaught() {
        infiltration.close();
        capture.open();
    }
});

const ride = createRideScene({
    onExit() {
        ride.close();
        infiltration.open();
    }
});

const station = createStationScene({
    onDoorForced() {
        station.close();
        control.open();
    },
    onBoard() {
        station.close();
        ride.open();
    }
});

const stairs = createStairsScene({
    onDone() {
        stairs.close();
        station.open();
    }
});

const theater = createTheaterScene({
    onExit() {
        theater.close();
        stairs.open();
    }
});

const hall = createHallScene({
    onEnterRoom() {
        hall.close();
        theater.open();
    }
});

const cinema = createCinemaScene({
    onFinish() {
        cinema.close();
        hall.open();
    }
});

const decoded = createDecodedScene({
    onFinish() {
        decoded.close();
        map.open("cinema");
    }
});

const shelf = createShelfScene({
    onSolved() {
        shelf.close();
        decoded.open();
    }
});

const library = createLibraryScene({
    onFound() {
        library.close();
        shelf.open();
    }
});

const judy = createJudyScene({
    onFinish() {
        judy.close();
        map.open("bibliotheque");
    }
});

const puzzle = createPuzzleScene({
    onSolved() {
        puzzle.close();
        judy.open();
    }
});

const trashSearch = createTrashSearchScene({
    onDone() {
        trashSearch.close();
        puzzle.open();
    }
});

const park = createParkScene({
    onFinish() {
        park.close();
        trashSearch.open();
    }
});

const map = createMapScene({
    onEnterPark() {
        map.close();
        park.open();
    },
    onEnterLibrary() {
        map.close();
        library.open();
    },
    onEnterCinema() {
        map.close();
        cinema.open();
    }
});

const pc = createPcScene({
    onLeave() {
        pc.close();
        map.open();
    }
});

const loading = createLoadingScene({
    onDone() {
        loading.close();
        pc.open();
    }
});

const apartment = createApartmentScene({
    onUnlock() {
        apartment.close();
        loading.open();
    }
});

const transition = createTransitionScene({
    onContinue() {
        transition.close();
        apartment.open();
    }
});

const intro = createIntroScene({
    onFinish() {
        transition.open();
    }
});

// Outils locaux facultatifs : le dossier dev/ n'est pas versionné, le jeu s'en passe
import("./dev/devtools.js").then(
    (dev) => dev.installDevTools({ intro, transition, apartment, loading, pc, map, park, trashSearch, puzzle, judy, library, shelf, decoded, cinema, hall, theater, stairs, station, control, ride, infiltration, capture, office, end }),
    () => {}
);

intro.open();
