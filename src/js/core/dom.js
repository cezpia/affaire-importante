/**
 * Petits utilitaires DOM partagés par toutes les scènes.
 */

/**
 * Renvoie l'élément portant cet id, ou lève une erreur explicite s'il manque
 * (évite les `null` silencieux quand le HTML et le JS divergent).
 * @param {string} id
 * @returns {HTMLElement}
 */
export function byId(id) {
    const element = document.getElementById(id);

    if (!element) {
        throw new Error(`Élément introuvable : #${id}`);
    }

    return element;
}

/**
 * Force le navigateur à appliquer les styles en attente.
 * Nécessaire pour relancer une animation ou désactiver une transition
 * "à chaud" (retirer puis remettre une classe dans la même frame).
 * @param {HTMLElement} element
 */
export function flushStyles(element) {
    void element.offsetWidth;
}

/**
 * Relance une animation CSS portée par une classe.
 * @param {HTMLElement} element
 * @param {string} className
 */
export function restartAnimation(element, className) {
    element.classList.remove(className);
    flushStyles(element);
    element.classList.add(className);
}

/**
 * Crée un élément sans passer par innerHTML (pas d'injection possible).
 *
 * Propriétés spéciales : `class`, `text`, `dataset`, `on<event>` (écouteur).
 * Toute autre propriété est affectée telle quelle si l'élément la connaît
 * (type, id, hidden, disabled…), sinon posée comme attribut.
 *
 * @param {string} tag
 * @param {Record<string, any>} [props]
 * @param {...(Node|string|null|false|undefined|Array<Node|string>)} children
 * @returns {HTMLElement}
 */
export function h(tag, props = {}, ...children) {
    const element = document.createElement(tag);

    for (const [key, value] of Object.entries(props)) {
        if (value === undefined || value === null || value === false) {
            continue;
        }

        if (key === "class") {
            element.className = value;
        } else if (key === "text") {
            element.textContent = value;
        } else if (key === "dataset") {
            Object.assign(element.dataset, value);
        } else if (key.startsWith("on")) {
            element.addEventListener(key.slice(2).toLowerCase(), value);
        } else if (key in element) {
            element[key] = value;
        } else {
            element.setAttribute(key, value);
        }
    }

    const nodes = children.flat().filter(function(child) {
        return child !== undefined && child !== null && child !== false;
    });

    element.append(...nodes);

    return element;
}
