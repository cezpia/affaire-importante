/**
 * Application Email : liste des messages et lecture du message sélectionné.
 */

import { byId, h } from "../../core/dom.js";
import { t } from "../../core/i18n.js";
import { TEXTES } from "../../data/textes.js";

export function createEmailApp() {
    const list = byId("emailList");
    const reader = byId("emailRead");

    function showEmail(index) {
        const mail = TEXTES.emails[index];

        list.querySelectorAll(".email-item").forEach(function(button, i) {
            button.classList.toggle("is-active", i === index);
        });

        const meta = h("p", {
            class: "email-meta",
            text:
                t("os.email.de") + " " + mail.from + "\n" +
                t("os.email.a") + " " + mail.to + "\n" +
                t("os.email.objet") + " " + mail.subject
        });
        meta.style.whiteSpace = "pre-line";

        reader.replaceChildren(
            meta,
            ...mail.body.map(function(line) {
                return h("p", { text: line });
            }),
            h("p", { text: mail.sign })
        );
    }

    /** Affiche la liste (objet en gras, expéditeur, date) et ouvre le premier message. */
    function render() {
        list.replaceChildren(
            ...TEXTES.emails.map(function(mail, index) {
                return h("button", {
                    type: "button",
                    class: "email-item",
                    onClick() {
                        showEmail(index);
                    }
                },
                    h("strong", { text: mail.subject }),
                    h("span", { text: mail.from }),
                    h("small", { text: mail.when })
                );
            })
        );

        showEmail(0);
    }

    return { render };
}
