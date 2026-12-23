/**
 * Captcha « Je suis un chat », façon reCAPTCHA : la case ouvre une grille de
 * 9 images, où il faut choisir tous les « esclaves » (les humains).
 * Une fois réussi, il le reste pour toute la partie.
 * Les textes sont dans TEXTES.os.site.defi, les images dans captchaImages.js.
 */

import { byId, h, restartAnimation } from "../../core/dom.js";
import { TEXTES } from "../../data/textes.js";
import { CAPTCHA_IMAGES } from "./captchaImages.js";

const SPINNER_MS = 700;

const LOGO = `<svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M9 22a15 15 0 0 1 27-7l4-4v15H25l6-6a8 8 0 0 0-13 2z" fill="#1c3aa9"/>
    <path d="M39 26a15 15 0 0 1-27 7l-4 4V22h15l-6 6a8 8 0 0 0 13-2z" fill="#4285f4"/>
    <path d="M9 22h9a8 8 0 0 0 0 4l-6 2-4-2z" fill="#a8a8a8"/>
</svg>`;

function shuffled(list) {
    const copy = list.slice();

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

export function createCaptcha({ onVerified: onSuccessOnce } = {}) {
    const site = TEXTES.os.site;
    const texts = site.defi;

    let verified = false;
    let overlay = null;
    let timer = null;

    /** Ferme la grille d'images (et annule son ouverture en cours). */
    function close() {
        clearTimeout(timer);

        if (overlay) {
            overlay.remove();
            overlay = null;
        }

        document.querySelectorAll(".captcha-check.is-loading").forEach(function(check) {
            check.classList.remove("is-loading");
        });
    }

    function openChallenge(onSuccess) {
        const grid = h("div", { class: "captcha-grid" });
        const message = h("p", { class: "captcha-error", "aria-live": "polite" });

        function fill() {
            grid.replaceChildren(...shuffled(CAPTCHA_IMAGES).map(function(image, number) {
                const tile = h("button", {
                    type: "button",
                    class: "captcha-tile",
                    "aria-pressed": "false",
                    "aria-label": texts.image + " " + (number + 1),
                    dataset: { human: String(image.human) },
                    onClick() {
                        const selected = tile.getAttribute("aria-pressed") === "true";

                        tile.setAttribute("aria-pressed", String(!selected));
                        message.textContent = "";
                    }
                });

                tile.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${image.svg}</svg>`;

                return tile;
            }));
        }

        function validate() {
            const correct = Array.from(grid.children).every(function(tile) {
                return tile.getAttribute("aria-pressed") === tile.dataset.human;
            });

            if (correct) {
                verified = true;
                onSuccessOnce?.();
                close();
                onSuccess();
                return;
            }

            fill();
            message.textContent = texts.reessayer;
            restartAnimation(box, "is-wrong");
        }

        const box = h("div", { class: "captcha-challenge", role: "dialog", "aria-modal": "true", "aria-labelledby": "captchaTarget" },
            h("header", { class: "captcha-header" },
                h("span", { text: texts.consigne }),
                h("strong", { id: "captchaTarget", text: texts.cible }),
                h("span", { text: texts.aide })
            ),
            grid,
            message,
            h("footer", { class: "captcha-footer" },
                h("button", {
                    type: "button",
                    class: "captcha-reload",
                    text: "⟳",
                    "aria-label": texts.nouveau,
                    onClick() {
                        fill();
                        message.textContent = "";
                    }
                }),
                h("button", { type: "button", class: "captcha-validate", text: texts.valider, onClick: validate })
            )
        );

        overlay = h("div", {
            class: "captcha-overlay",
            // Un clic à côté referme, comme le vrai
            onClick(event) {
                if (event.target === overlay) {
                    close();
                }
            },
            onKeydown(event) {
                if (event.key === "Escape") {
                    close();
                }
            }
        }, box);

        fill();
        byId("pcOs").append(overlay);
        grid.firstElementChild.focus();
    }

    /**
     * La case à cocher, à insérer dans la page.
     * @param {() => void} onVerified Appelé quand le joueur réussit.
     */
    function createWidget(onVerified) {
        const check = h("button", {
            type: "button",
            class: "captcha-check",
            id: "captchaBox",
            role: "checkbox",
            "aria-checked": String(verified),
            "aria-labelledby": "captchaLabel",
            onClick() {
                if (verified || check.classList.contains("is-loading")) {
                    return;
                }

                check.classList.add("is-loading");

                timer = setTimeout(function() {
                    check.classList.remove("is-loading");
                    openChallenge(function() {
                        check.setAttribute("aria-checked", "true");
                        onVerified();
                    });
                }, SPINNER_MS);
            }
        });

        const brand = h("span", { class: "captcha-brand" });
        brand.innerHTML = LOGO;
        brand.append(h("span", { text: texts.marque }), h("small", { text: texts.mentions }));

        return h("div", { class: "captcha" },
            check,
            h("span", { class: "captcha-label", id: "captchaLabel", text: site.captcha }),
            brand
        );
    }

    /** Oublie la réussite. */
    function reset() {
        close();
        verified = false;
    }

    return {
        createWidget,
        close,
        /** Partie reprise : le captcha avait déjà été réussi. */
        restore() {
            verified = true;
        },
        reset,
        get verified() {
            return verified;
        }
    };
}
