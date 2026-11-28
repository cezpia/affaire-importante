/* =========================================================
   TEXTES DU JEU — tout ce qui s'affiche se modifie ici.

   Chaque valeur n'est écrite qu'à un seul endroit :
   - les valeurs utilisées plusieurs fois sont dans la première
     partie (NOM_..., MOT_DE_PASSE_..., etc.) ;
   - le reste est dans TEXTES, qui les réutilise.
   Pour changer un nom, un mot de passe ou un libellé, modifie
   la valeur dans la première partie : elle se met à jour partout.

   Ce fichier est chargé en premier (voir index.html).
========================================================= */

/* ---------- Valeurs communes (définies une seule fois) ---------- */

// Affiché en majuscules par le CSS (.speaker) ; ailleurs, la casse est celle-ci
const NOM_SERGENT = "Sergent Judy";
const NOM_LILITH = "Lilith";
const TON_HUMAIN = "Ton humain";
const LIVREUR = "Le livreur de croquettes";

const MOT_DE_PASSE_PC = "saumon99";
const MOT_DE_PASSE_SITE = "ronron";

const NOM_SITE = "Parc des Pigeons";
const DOMAINE_SITE = "parcdespigeons.chat";
const ESPACE_MEMBRE = "Espace membre";
const CAPTCHA = "Je suis un chat";

const LIBELLE_MOT_DE_PASSE = "Mot de passe";
const MOT_DE_PASSE_INCORRECT = "Mot de passe incorrect.";

const HEURE_SORTIE = "Aujourd'hui 07:58";

const NOM_PARC = "Parc des Pigeons";
const ADRESSE_PARC = "9 allée des Platanes";

/* ---------- Tous les textes ---------- */

const TEXTES = {

    /* ---------- Page ---------- */

    titrePage: "Affaire Lilith — Enquête féline",

    // Libellés pour les lecteurs d'écran (non affichés)
    aria: {
        reduire: "Réduire",
        fermer: "Fermer",
        precedent: "Précédent",
        accueil: "Accueil",
        lampeAllumee: "Lampe : allumée, cliquer pour éteindre",
        lampeEteinte: "Lampe : éteinte, cliquer pour allumer"
    },

    /* ---------- Accueil (haut de l'écran) ---------- */

    accueil: {
        titre: "Une affaire importante",
        sousTitre: "Bureau de Police"
    },

    chapitres: {
        intro: 'INTRODUCTION<br><span class="chapter-number">N° 041</span>',
        partie1: 'PARTIE 1<br><span class="chapter-number">N° 002</span>'
    },

    /* ---------- Introduction : dialogues du sergent ---------- */

    dialogue: {
        // Nom affiché au tout début (et sur l'image du sergent)
        locuteur: NOM_SERGENT
    },

    // Dialogues du sergent, séparés selon ce qui se passe à l'écran :
    //   avant      : l'avis n'est pas encore affiché
    //   affichage  : le policier se décale et l'avis apparaît (première ligne)
    //   apres      : l'avis se réduit sur le côté et le policier revient au centre
    dialogues: {
        avant: [
            {
                speaker: NOM_SERGENT,
                text: "Bonjour collègue !"
            },
            {
                speaker: NOM_SERGENT,
                text: "Je viens de recevoir une affaire de la plus haute importance, tu vas t'en charger."
            },
            {
                speaker: NOM_SERGENT,
                text: "Lilith, le chat de Maiabey, a disparuuuuuuuuuuuuuuuuu !"
            }
        ],
        affichage: [
            {
                speaker: NOM_SERGENT,
                text: "Voici l'avis de disparition !"
            },
            {
                speaker: NOM_SERGENT,
                text: "Elle a disparu ce matin vers 8h."
            }
        ],
        apres: [
            {
                speaker: NOM_SERGENT,
                text: "Son humain fait que pleurer depuis. C'est grave relou."
            },
            {
                speaker: NOM_SERGENT,
                text: "On a résolu aucune affaire depuis 2019, c'est trop la loose. Mais je crois en toi super collègue !"
            },
            {
                speaker: NOM_SERGENT,
                text: "Allez ! Je pense que tu devrais commencer par fouiller son appartement."
            }
        ]
    },

    bouton: {
        suivant: "SUIVANT ▶",
        terminer: "TERMINER ▼",
        commencer: "COMMENCER L'ENQUÊTE ▶"
    },

    indice: {
        continuer: "Clique pour continuer...",
        terminerTexte: "Clique pour terminer le texte...",
        missionCommence: "La mission commence !"
    },

    /* ---------- Avis de disparition ---------- */

    avis: {
        titre: "AVIS DE DISPARITION",
        // Affiché en majuscules par le CSS
        nom: NOM_LILITH,
        texte: "Disparue mystérieusement.<br>Si vous l'apercevez, contactez le " + NOM_SERGENT + "."
    },

    /* ---------- Transition : écran entre l'intro et l'appartement ---------- */

    transition: {
        texte: "Le " + NOM_SERGENT + " pense qu'il faudrait commencer par fouiller l'appartement pour trouver des indices.",
        bouton: "ALLER À L'APPARTEMENT"
    },

    /* ---------- Partie 1 : l'appartement ---------- */

    appartement: {
        titre: "L'APPARTEMENT",
        indice: "Clique sur les objets de la pièce.",
        fermer: "FERMER"
    },

    // Fenêtres qui s'ouvrent en cliquant sur les objets de la pièce
    popups: {
        ordinateur: {
            titre: "Ordinateur verrouillé",
            consigne: "Entre le mot de passe pour accéder au PC.",
            label: LIBELLE_MOT_DE_PASSE,
            erreur: MOT_DE_PASSE_INCORRECT,
            bouton: "DÉVERROUILLER ▶"
        },
        frigo: {
            titre: "Frigo",
            // Post-it écrit à la main (HTML autorisé : la signature est en bas à droite)
            postit: "Liste de courses : du saumon pour " + NOM_LILITH + ", du saumon, et encore plus de saumon.<span class=\"postit-sign\">" + NOM_LILITH + "</span>"
        },
        canape: {
            titre: "Canapé moelleux",
            // Papier chiffonné trouvé entre les coussins
            intro: "Entre les coussins extra moelleux, tu trouves ce papier chiffonné.",
            note: "Merci pour ce cadeau ! Comment as-tu su que mon nombre préféré est le 99 ?"
        },
        etagere: {
            titre: "Étagère",
            // Texte affiché dans la fenêtre, puis la note blanche cachée
            intro: "Entre les livres était cachée cette note.",
            note: "Penser à changer mon mot de passe, mettre mon aliment favori avec mon nombre préféré n'est pas très sécurisé !"
        }
    },

    // Blagues du canapé, de la plante et de l'étagère
    blagues: {
        plante: {
            titre: "Plante verte",
            texte: "Une fougère suspicieuse, elle a tout vu mais elle ne veut rien dire."
        }
    },

    /* ---------- Objets dans le noir (lumière éteinte) ---------- */
    // Le PC n'a pas de message dans le noir : il reste celui de la lumière allumée.

    obscurite: {
        canape: "Un grand canapé, il a l'air violet ou rose.",
        plante: "Hein C'est quoi ça ? Ca ressemble à une fougère…",
        etagere: "Il y a plein de livres, tu risques de tout faire tomber si tu y touches sans rien voir.",
        frigo: "Il y a l'air d'avoir un post-it, mais tu ne vois pas ce qui est écrit dessus."
    },

    /* ---------- Partie 2 : le PC (faux OS) ---------- */

    os: {
        logo: "🌸 LilithOS",

        // Icônes du bureau (libellés)
        icones: {
            email: "Email",
            web: "Web",
            trash: "Corbeille"
        },

        // Titres des fenêtres (titre = dans la barre ; tache = dans la barre des tâches)
        fenetres: {
            email: { titre: "📧 Email", tache: "Email" },
            trash: { titre: "🗑️ Corbeille", tache: "Corbeille" },
            web: { titre: "🌐 Navigateur", tache: "Navigateur" },
            note: { titre: "📄 secret_FINAL_V8.txt - Bloc-notes", tache: "Bloc-notes" }
        },

        email: {
            de: "De :",
            a: "À :",
            objet: "Objet :",
            sansObjet: "(sans objet)"
        },

        corbeille: {
            consigne: "Sélectionne un élément puis clique sur RESTAURER.",
            fichier: "📄 secret_FINAL_V8.txt",
            restaurer: "RESTAURER",
            vide: "La corbeille est vide.",
            selectionne: "Sélectionne d'abord le fichier.",
            restaure: "Fichier restauré : il est revenu sur le bureau.",
            iconeSecret: "secret_FINAL_V8.txt"
        },

        // Contenu du fichier secret (bloc-notes)
        note: "Mot de passe du " + NOM_SITE + " :\n\n" + MOT_DE_PASSE_SITE + "\n\nSUPPRIMER APRES LECTURE !\n(version 8, cette fois c'est la bonne)",

        navigateur: {
            historique: "🕘 Historique",
            titreHistorique: "Historique",
            // Émoji affiché devant le nom du moteur (teinté en CSS)
            icone: "🧭",
            moteur: "Ronronle",
            rechercher: "Rechercher sur le web…",
            resultats: "Résultats pour",
            aucunResultat: "Aucun résultat. Essaie autre chose.",
            lienSite: DOMAINE_SITE + " — " + ESPACE_MEMBRE
        },

        // Adresses affichées dans la barre d'adresse
        adresses: {
            accueil: "ronronle.chat",
            recherche: "ronronle.chat/recherche",
            site: DOMAINE_SITE + "/espace-membre"
        },

        // Site protégé (Parc des Pigeons)
        site: {
            titre: NOM_SITE,
            consigne: "Espace membre réservé aux chats. Confirme que tu n'es pas un humain :",
            captcha: CAPTCHA,
            motDePasse: LIBELLE_MOT_DE_PASSE,
            entrer: "ENTRER ▶",
            erreurCaptcha: "Coche d'abord « " + CAPTCHA + " ».",
            erreurMotDePasse: MOT_DE_PASSE_INCORRECT,
            // Site une fois connecté : bandeau, menu cliquable et pages
            bandeau: "🕊️ " + NOM_SITE,

            // Menu du haut (dans l'ordre d'affichage)
            menu: [
                { page: "accueil", label: "Accueil" },
                { page: "horaires", label: "Horaires" },
                { page: "emplacement", label: "Emplacement" },
                { page: "mentions", label: "Mentions légales" }
            ],

            pages: {
                accueil: {
                    titre: "Bienvenue, chat !",
                    image: "images/parc_pigeons.jpg",
                    texte: "Le parc des Pigeons est super ! En pleinne ville, il y a de l'herbe, des gros arbres, des bancs et une fontaine qui marche pas. Les pigeons y tiennent régulièrement leurs réunions, chaque matin, sur le banc du milieu."
                },
                horaires: {
                    titre: "Horaires",
                    texte: "De 0h à minuit. Les pigeons ne dorment jamais."
                },
                emplacement: {
                    titre: "Emplacement",
                    texte: NOM_PARC + ", " + ADRESSE_PARC + ". Entrée par le portail vert.",
                    bouton: "Y ALLER"
                },
                mentions: {
                    titre: "Mentions légales",
                    texte: "Le fonctionnement du site ainsi que sa sécurité ne sont pas garantis.<br><br><strong>Données personnelles :</strong><br>Toutes vos données ont bien été récupérées, nous vous en remercions.<br><br><strong>Propriété intellectuelle :</strong><br>Toute reproduction est interdite."
                }
            }
        }
    },

    /* ---------- Emails (le plus récent en premier) ---------- */

    emails: [
        {
            from: NOM_LILITH,
            to: "Les amis",
            subject: "(sans objet)",
            when: HEURE_SORTIE,
            body: [
                "Je pars faire des trucs de chat.",
                "Ne m'attendez pas."
            ],
            sign: NOM_LILITH
        },
        {
            from: LIVREUR,
            to: NOM_LILITH,
            subject: "Votre commande",
            when: "Hier 18:20",
            body: [
                "Bonjour,",
                "Votre commande de croquettes est arrivée. Le livreur a eu un peu peur du pigeon sur le paillasson. Il a laissé le sac et est reparti en courant.",
                "Merci de ne pas le rappeler."
            ],
            sign: "Le livreur (toujours traumatisé)"
        },
        {
            from: TON_HUMAIN,
            to: NOM_LILITH,
            subject: "Tu dors sur mon clavier",
            when: "Hier 22:05",
            body: [
                "Lilith, encore toi.",
                "Tu as envoyé 14 emails au voisin avec uniquement la lettre « z ».",
                "Arrête. Je t'aime, mais pas le dimanche."
            ],
            sign: TON_HUMAIN
        }
    ],

    /* ---------- Historique du navigateur (le plus récent en premier) ----------
       gate : la recherche mène au site protégé (captcha + mot de passe).
       Sinon : une courte fausse page web (url, siteName, title, text). */

    historique: [
        {
            when: HEURE_SORTIE,
            query: "Comment ouvrir une porte ?",
            url: "conseils-chats.chat/porte",
            siteName: "conseils-chats.chat",
            title: "Comment ouvrir une porte ?",
            text: "Étape 1 : te placer devant la porte. Étape 2 : miauler avec insistance. Étape 3 : attendre qu'un humain s'en occupe. Ça marche neuf fois sur dix. La dixième fois, la porte était déjà ouverte."
        },
        {
            when: "Aujourd'hui 07:41",
            query: NOM_PARC + " : emplacement",
            gate: true
        },
        {
            when: "Hier 22:12",
            query: "Combien de temps peut-on fixer un mur avant que l'humain s'inquiète ?",
            url: "questions-chats.chat/mur",
            siteName: "questions-chats.chat",
            title: "Fixer un mur : la durée idéale",
            text: "Résultat moyen : 14 minutes. Au-delà, l'humain demande si tout va bien, puis il filme. Conseil : cligne lentement des yeux pour le rassurer. Le mur, lui, n'a rien fait de mal."
        },
        {
            when: "Avant-hier 11:50",
            query: "J'ai vomi sur le tapis. Comment faire croire que c'était déjà là ?",
            url: "forum-chats.chat/tapis",
            siteName: "forum-chats.chat",
            title: "Tapis taché : que faire ?",
            text: "Méthode 1 : pousse le tapis pour que la tache ait l'air ancienne. Méthode 2 : rallonge-toi dessus avec un air innocent. Méthode 3 : regarde l'humain droit dans les yeux et ne dis rien. Déconseillé : avouer."
        },
        {
            when: "Avant-hier 23:14",
            query: "Pourquoi mon humain me regarde quand je fais caca ?",
            url: "questions-chats.chat/humains",
            siteName: "questions-chats.chat",
            title: "Pourquoi l'humain regarde ?",
            text: "Il attend peut-être des explications. Il s'inquiète pour ta santé. Ou il a simplement envie de partager un moment. Conseil : tourne-lui le dos et fais semblant d'être très occupé."
        }
    ],

    /* ---------- Écran de connexion (entre l'appartement et le PC) ---------- */

    connexion: {
        titre: "Connexion à la session",
        // Lignes affichées une à une pendant le chargement
        lignes: [
            "Connexion à la session de " + NOM_LILITH + "…",
            "Vérification du mot de passe… OK",
            "Chargement du bureau…",
            "Synchronisation des emails… 3 nouveaux",
            "Bienvenue, " + NOM_LILITH + ". Ne touche pas au clavier."
        ]
    },

    /* ---------- Partie 3 : placeholder ---------- */

    etapeTrois: {
        titre: "ÉTAPE 3<br>LA VILLE",
        texte: "Lilith est quelque part en ville. Il est temps de la chercher.",
        suite: "Suite de l'enquête bientôt disponible..."
    }
};

/* =========================================================
   Outils : lire un texte et remplir les éléments de la page
========================================================= */

// t("avis.titre") renvoie TEXTES.avis.titre
function t(chemin) {
    return chemin.split(".").reduce(function(objet, cle) {
        return objet[cle];
    }, TEXTES);
}

// Remplit les éléments HTML marqués avec data-texte, data-texte-html ou data-texte-alt
function appliquerTextes() {
    document.title = TEXTES.titrePage;

    document.querySelectorAll("[data-texte]").forEach(function(el) {
        el.textContent = t(el.dataset.texte);
    });

    document.querySelectorAll("[data-texte-html]").forEach(function(el) {
        el.innerHTML = t(el.dataset.texteHtml);
    });

    document.querySelectorAll("[data-texte-alt]").forEach(function(el) {
        el.alt = t(el.dataset.texteAlt);
    });

    document.querySelectorAll("[data-texte-aria]").forEach(function(el) {
        el.setAttribute("aria-label", t(el.dataset.texteAria));
    });
}

appliquerTextes();
