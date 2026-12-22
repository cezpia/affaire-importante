/**
 * Le réseau du puzzle : la ligne ARRIVÉE → SORTIE, des impasses, une voie vers
 * notre station, et le trajet du métro dessus. Uniquement de la géométrie et
 * des règles (le dessin est dans switchPuzzle.js). Plan de 400 x 300.
 *
 * Les métros ne roulent que dans un sens : chaque aiguillage a une entrée
 * (X.t) et deux voies (X.0 et X.1).
 * `from: null` = arrivée des métros ; `to` : null = impasse, "exit" = sortie,
 * "station" = gagné.
 */

export const EDGES = {
    // La ligne, qui mène de base à la sortie
    entry: { from: null, to: "A.t", points: [[18, 235], [90, 235]] },
    first: { from: "A.0", to: "B.t", points: [[90, 235], [175, 235]] },
    second: { from: "B.0", to: "C.t", points: [[175, 235], [275, 235]] },
    exit: { from: "C.0", to: "exit", points: [[275, 235], [382, 235]] },
    garage: { from: "A.1", to: null, points: [[90, 235], [112, 247], [128, 270], [170, 270]] },
    depot: { from: "B.1", to: null, points: [[175, 235], [197, 247], [213, 270], [255, 270]] },
    // Vers notre station
    inner: { from: "C.1", to: "D.t", points: [[275, 235], [296, 222], [312, 196], [312, 170]] },
    works: { from: "D.0", to: null, points: [[312, 170], [318, 140], [338, 128], [382, 128]] },
    climb: { from: "D.1", to: "E.t", points: [[312, 170], [292, 140], [270, 130], [225, 130]] },
    middle: { from: "E.1", to: "F.t", points: [[225, 130], [145, 130]] },
    rubble: { from: "E.0", to: null, points: [[225, 130], [205, 118], [190, 96], [138, 96]] },
    deadTrack: { from: "F.0", to: null, points: [[145, 130], [52, 130]] },
    platform: { from: "F.1", to: "station", points: [[145, 130], [122, 116], [108, 84], [90, 66], [56, 66]] }
};

// Les aiguillages, dans l'ordre de leurs numéros (1 à 6) ; `badge` = place du numéro
export const SWITCHES = [
    { name: "A", at: [90, 235], badge: [90, 216] },
    { name: "B", at: [175, 235], badge: [175, 216] },
    { name: "C", at: [275, 235], badge: [264, 216] },
    { name: "D", at: [312, 170], badge: [334, 174] },
    { name: "E", at: [225, 130], badge: [232, 150] },
    { name: "F", at: [145, 130], badge: [150, 150] }
];

export const START = { edge: "entry", distance: 13 };

const BUFFER = 13;   // demi-longueur du métro : il s'arrête contre le heurtoir

const segments = (points) => points.slice(1).map(function(to, i) {
    const from = points[i];

    return { from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1]) };
});

export function edgeLength(name) {
    return segments(EDGES[name].points).reduce((total, segment) => total + segment.length, 0);
}

/** Point et cap (en degrés) à `distance` du début d'une voie. */
export function pointAt(name, distance) {
    const list = segments(EDGES[name].points);
    let rest = distance;
    let segment = list[0];

    for (segment of list) {
        if (rest <= segment.length) {
            break;
        }

        rest -= segment.length;
    }

    const k = Math.max(0, Math.min(1, rest / segment.length));
    const [x0, y0] = segment.from;
    const [x1, y1] = segment.to;

    return {
        x: x0 + (x1 - x0) * k,
        y: y0 + (y1 - y0) * k,
        angle: Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI
    };
}

/** La voie raccordée à un port ("C.1", "A.t"…) et le bout qui y touche. */
export function edgeAt(port) {
    for (const [name, edge] of Object.entries(EDGES)) {
        if (edge.from === port || edge.to === port) {
            return { name, atStart: edge.from === port };
        }
    }

    throw new Error("Port sans voie : " + port);
}

/**
 * Fait rouler le métro.
 * @param {{ edge: string, distance: number }} train Modifié sur place.
 * @param {boolean[]} switches false = voie 0, true = voie 1.
 * @param {number} length Distance à parcourir.
 * @returns {"station" | "lost" | null} "lost" : impasse ou sortie, ce métro est parti.
 */
export function advance(train, switches, length) {
    let rest = length;

    while (rest > 0) {
        const end = EDGES[train.edge].to;
        const stop = edgeLength(train.edge) - (end === null ? BUFFER : 0);

        if (train.distance + rest < stop) {
            train.distance += rest;
            return null;
        }

        rest -= stop - train.distance;
        train.distance = stop;

        if (end === "station") {
            return "station";
        }

        if (end === null || end === "exit") {
            return "lost";
        }

        const name = end.split(".")[0];
        const index = SWITCHES.findIndex((item) => item.name === name);

        train.edge = edgeAt(name + "." + Number(switches[index])).name;
        train.distance = 0;
    }

    return null;
}
