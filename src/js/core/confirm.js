/**
 * Bouton à deux clics, pour les actions définitives : le premier le fait
 * passer en « sûr ? », le second agit. Sans second clic, il se désarme.
 */

const CONFIRM_MS = 3500;   // délai pour confirmer

/**
 * @param {HTMLButtonElement} button
 * @param {object} options
 * @param {string} options.label Texte du bouton au repos.
 * @param {string} options.confirmLabel Texte en attente du second clic.
 * @param {() => void} options.onConfirm
 * @returns {() => void} désarme le bouton
 */
export function confirmButton(button, { label, confirmLabel, onConfirm }) {
    let timer = null;

    function setConfirming(on) {
        clearTimeout(timer);
        button.classList.toggle("is-confirming", on);
        button.textContent = on ? confirmLabel : label;

        if (on) {
            timer = setTimeout(() => setConfirming(false), CONFIRM_MS);
        }
    }

    button.addEventListener("click", function() {
        const confirmed = button.classList.contains("is-confirming");

        setConfirming(!confirmed);

        if (confirmed) {
            onConfirm();
        }
    });

    return () => setConfirming(false);
}
