/**
 * La progression, gardée dans le navigateur (localStorage) :
 *   { v, step, name?, flags, reached }
 *   step  : l'étape en cours (voir STEPS dans main.js)
 *   name  : le pseudo signé sur la carte de membre
 *   flags : ce qui est déjà fait à l'intérieur d'une étape (captcha, fichier restauré)
 *   reached : rang du chapitre le plus avancé (voir CHAPTERS dans main.js)
 *
 * Rien n'est écrit tant que le premier chapitre n'est pas fini : jusque-là,
 * le joueur est considéré comme n'ayant jamais joué.
 *
 * Si le stockage est refusé (navigation privée stricte…), le jeu marche
 * quand même, sans sauvegarde.
 */

const KEY = "affaire-importante.progression";
const VERSION = 1;   // à augmenter si les étapes changent au point de fausser les anciennes sauvegardes

const empty = () => ({ v: VERSION, step: null, flags: {}, reached: 0 });

/** La sauvegarde, ou null s'il n'y en a pas (ou si elle est illisible). */
export function loadSave() {
    try {
        const data = JSON.parse(localStorage.getItem(KEY));

        return data && data.v === VERSION && typeof data.step === "string" && data.reached > 0
            ? { ...empty(), ...data }
            : null;
    } catch (error) {
        return null;
    }
}

function write(data) {
    try {
        localStorage.setItem(KEY, JSON.stringify(data));
    } catch (error) {
        // stockage plein ou interdit : on joue sans sauvegarde
    }
}

/** Retient l'étape atteinte, et débloque son chapitre. */
export function saveStep(step, { name, chapter = 0 } = {}) {
    const data = loadSave() || empty();
    const reached = Math.max(data.reached, chapter);

    if (reached > 0) {   // le premier chapitre n'est pas fini : rien à garder
        write({ ...data, step, name: name ?? data.name, reached });
    }
}

/** Repart d'une étape, à neuf : les chapitres débloqués sont gardés. */
export function restartSave(step) {
    const data = loadSave();

    if (data) {
        write({ ...empty(), step, reached: data.reached });
    }
}

/** Retient un détail accompli à l'intérieur d'une étape. */
export function saveFlag(flag) {
    const data = loadSave();

    if (data) {
        write({ ...data, flags: { ...data.flags, [flag]: true } });
    }
}

/** Efface tout, chapitres débloqués compris. */
export function clearSave() {
    try {
        localStorage.removeItem(KEY);
    } catch (error) {
        // rien à effacer
    }
}
