/**
 * Navigateur du faux OS : moteur de recherche "Ronronle", historique,
 * fausses pages, et site protégé du Parc des Pigeons.
 *
 * Pages : home | results | article | gate | ok
 */

import { byId, h } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { MOTS_DE_PASSE, TEXTES } from "../../data/textes.js";
import { createCaptcha } from "./captcha.js";

// Toute recherche contenant ce mot mène au site protégé
const GATE_KEYWORD = "pigeon";

/**
 * @param {object} options
 * @param {() => void} options.onEnterPark Appelé au clic sur "Y ALLER" (page Emplacement).
 */
export function createBrowserApp({ onEnterPark, onCaptcha }) {
    const webPage = byId("webPage");
    const address = byId("browserAddr");
    const historyButton = byId("historyBtn");
    const historyPanel = byId("historyPanel");
    const historyList = byId("historyList");
    const backButton = byId("navBack");
    const homeButton = byId("navHome");

    let currentPage = { name: "home", data: null };
    let pageStack = [];

    // Gardé pour toute la partie : un captcha réussi le reste
    const captcha = createCaptcha({ onVerified: onCaptcha });

    /* ---------- Navigation ---------- */

    /** Change de page et garde l'ancienne pour le bouton Précédent. */
    function showPage(name, data) {
        pageStack.push(currentPage);
        currentPage = { name, data };

        displayPage(name, data);
    }

    function addressFor(name, data) {
        switch (name) {
            case "article": return data.url;
            case "home": return t("os.adresses.accueil");
            case "results": return t("os.adresses.recherche");
            default: return t("os.adresses.site");
        }
    }

    function displayPage(name, data) {
        captcha.close();

        address.textContent = addressFor(name, data);

        historyPanel.hidden = true;
        historyButton.setAttribute("aria-expanded", "false");

        switch (name) {
            case "home": renderHome(); break;
            case "results": renderResults(data); break;
            case "article": renderArticle(data); break;
            case "gate": renderGate(); break;
            case "ok": renderSiteOk(); break;
        }
    }

    /** Remet le navigateur sur la page d'accueil, sans historique de navigation. */
    function reset() {
        currentPage = { name: "home", data: null };
        pageStack = [];

        displayPage("home");
    }

    /* ---------- Pages ---------- */

    function renderHome() {
        const input = h("input", {
            id: "searchInput",
            type: "text",
            autocomplete: "off",
            placeholder: t("os.navigateur.rechercher")
        });

        const form = h("form", {
            class: "search-form",
            id: "searchForm",
            onSubmit(event) {
                event.preventDefault();

                const query = input.value.trim();

                if (query) {
                    showPage("results", query);
                }
            }
        },
            input,
            h("button", { class: "popup-btn", type: "submit", text: "🔍" })
        );

        const logo = h("p", { class: "search-logo" },
            h("span", { class: "search-icon", text: t("os.navigateur.icone") }),
            " " + t("os.navigateur.moteur")
        );

        webPage.replaceChildren(logo, form);
    }

    /** Entrées de l'historique qui correspondent à une recherche. */
    function findHistoryEntries(query) {
        const normalized = query.trim().toLowerCase();

        return TEXTES.historique.filter(function(entry) {
            if (entry.gate && normalized.includes(GATE_KEYWORD)) {
                return true;
            }

            return entry.query.toLowerCase() === normalized;
        });
    }

    function renderResults(query) {
        const found = findHistoryEntries(query);

        const card = h("div", { class: "result-card" });

        if (found.length === 0) {
            card.append(h("p", { text: t("os.navigateur.aucunResultat") }));
        }

        found.forEach(function(entry) {
            card.append(h("button", {
                type: "button",
                class: "result-link",
                text: entry.gate ? t("os.navigateur.lienSite") : entry.title,
                onClick() {
                    showPage(entry.gate ? "gate" : "article", entry.gate ? undefined : entry);
                }
            }));
        });

        webPage.replaceChildren(
            h("p", { text: t("os.navigateur.resultats") + " « " + query + " »" }),
            card
        );
    }

    function renderArticle(entry) {
        webPage.replaceChildren(
            h("article", { class: "fake-article" },
                h("p", { class: "article-site", text: entry.siteName }),
                h("h2", { class: "article-title", text: entry.title }),
                h("p", { class: "article-text", text: entry.text })
            )
        );
    }

    /** Site protégé : captcha, puis mot de passe. */
    function renderGate() {
        const site = TEXTES.os.site;

        const password = h("input", {
            id: "siteCode",
            type: "search",   // pas "password" : c'est un jeu, pas de gestionnaire de mots de passe
            name: "code-jeu",
            autocomplete: "off",
            autocapitalize: "none",
            autocorrect: "off",
            "data-1p-ignore": "",
            "data-lpignore": "true",
            "data-bwignore": "",
            spellcheck: false,
            disabled: !captcha.verified
        });

        const error = h("p", { class: "pc-error", id: "siteError", hidden: true });

        function showError(message) {
            error.textContent = message;
            error.hidden = false;
        }

        const form = h("form", {
            class: "site-form",
            id: "siteForm",
            onSubmit(event) {
                event.preventDefault();

                if (!captcha.verified) {
                    showError(t("os.site.erreurCaptcha"));
                    return;
                }

                if (password.value.trim().toLowerCase() === MOTS_DE_PASSE.site) {
                    showPage("ok");
                    return;
                }

                showError(t("os.site.erreurMotDePasse"));
                password.select();
            }
        },
            h("label", { htmlFor: "siteCode", class: "site-pwd-label", text: site.motDePasse }),
            password,
            error,
            h("button", { class: "popup-btn", type: "submit", text: site.entrer })
        );

        webPage.replaceChildren(
            h("div", { class: "site-page" },
                h("h2", { class: "site-title", text: site.titre }),
                h("p", { class: "site-consigne", text: site.consigne }),
                captcha.createWidget(function() {
                    password.disabled = false;
                    error.hidden = true;
                    password.focus();
                }),
                form
            )
        );
    }

    /** Site du parc une fois connecté : menu cliquable + une page à la fois. */
    function renderSiteOk(pageName = "accueil") {
        const site = TEXTES.os.site;
        const page = site.pages[pageName];

        const nav = h("nav", { class: "site-nav" },
            site.menu.map(function(item) {
                const isCurrent = item.page === pageName;

                return h("button", {
                    type: "button",
                    class: "site-nav-item" + (isCurrent ? " is-current" : ""),
                    text: item.label,
                    "aria-current": isCurrent ? "page" : null,
                    onClick() {
                        // Change de page sans quitter le site (pas d'entrée d'historique)
                        renderSiteOk(item.page);
                    }
                });
            })
        );

        // Le texte des pages est un contenu du jeu (src/js/data/textes.js) :
        // du HTML simple (<br>, <strong>) y est autorisé.
        const text = h("p", { class: "site-text" });
        text.innerHTML = page.texte;

        webPage.replaceChildren(
            h("div", { class: "site-ok" },
                h("header", { class: "site-banner", text: site.bandeau }),
                nav,
                h("article", { class: "site-page-content" },
                    h("h2", { class: "site-heading", text: page.titre }),
                    // Image : seulement sur la page d'accueil
                    h("div", { class: "site-image-slot" },
                        page.image && h("img", { class: "site-image", src: page.image, alt: page.titre })
                    ),
                    text,
                    // Bouton "Y ALLER" : seulement sur la page Emplacement
                    h("div", { class: "site-action-slot" },
                        page.bouton && h("button", {
                            type: "button",
                            class: "popup-btn site-action",
                            id: "siteContinue",
                            text: page.bouton,
                            onClick: onEnterPark
                        })
                    )
                )
            )
        );
    }

    /* ---------- Barre d'outils et historique ---------- */

    function renderHistory() {
        historyList.replaceChildren(
            ...TEXTES.historique.map(function(entry) {
                return h("li", {},
                    h("button", {
                        type: "button",
                        class: "history-item",
                        onClick() {
                            historyPanel.hidden = true;

                            if (entry.gate) {
                                showPage("gate");
                            } else {
                                showPage("article", entry);
                            }
                        }
                    },
                        h("span", { text: entry.query }),
                        h("small", { text: entry.when })
                    )
                );
            })
        );
    }

    historyButton.addEventListener("click", function() {
        const opening = historyPanel.hidden;

        if (opening) {
            renderHistory();
        }

        historyPanel.hidden = !opening;
        historyButton.setAttribute("aria-expanded", String(opening));
    });

    homeButton.addEventListener("click", function() {
        showPage("home");
    });

    backButton.addEventListener("click", function() {
        const previous = pageStack.pop();

        if (!previous) {
            return;
        }

        currentPage = previous;
        displayPage(previous.name, previous.data);
    });

    return { reset, close: captcha.close, resetCaptcha: captcha.reset, restoreCaptcha: captcha.restore };
}
