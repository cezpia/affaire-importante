/**
 * Écriture d'un texte caractère par caractère (boîtes de dialogue).
 */

/**
 * @param {object} options
 * @param {HTMLElement} options.target   Élément qui reçoit le texte.
 * @param {number} options.delay         Délai entre deux caractères (ms).
 * @param {() => void} [options.onStart]  Appelé au début de l'écriture.
 * @param {() => void} [options.onFinish] Appelé quand tout le texte est affiché.
 */
export function createTypewriter({ target, delay, onStart, onFinish }) {
    let timer = null;
    let text = "";
    let index = 0;
    let typing = false;

    function step() {
        if (!typing) {
            return;
        }

        if (index < text.length) {
            target.textContent += text.charAt(index);
            index++;
            timer = setTimeout(step, delay);
        } else {
            finish();
        }
    }

    /** Commence à écrire un nouveau texte (interrompt le précédent). */
    function start(newText) {
        clearTimeout(timer);

        text = newText;
        index = 0;
        typing = true;
        target.textContent = "";

        if (onStart) {
            onStart();
        }

        step();
    }

    /** Affiche immédiatement tout le texte restant. */
    function finish() {
        if (!typing) {
            return;
        }

        clearTimeout(timer);
        typing = false;
        target.textContent = text;

        if (onFinish) {
            onFinish();
        }
    }

    /** Interrompt l'écriture sans rien afficher de plus ni appeler onFinish. */
    function stop() {
        clearTimeout(timer);
        typing = false;
    }

    return {
        start,
        finish,
        stop,
        get isTyping() {
            return typing;
        }
    };
}
