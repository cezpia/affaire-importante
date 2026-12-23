/* =========================================================
   CONTENU DU JEU : tout ce qui s'affiche se modifie ici.

   Chaque valeur n'est écrite qu'à un seul endroit :
   - les valeurs utilisées plusieurs fois sont dans la première
     partie (NOM_..., MOT_DE_PASSE_..., etc.) ;
   - le reste est dans TEXTES, qui les réutilise.
   Pour changer un nom, un mot de passe ou un libellé, modifie
   la valeur dans la première partie : elle se met à jour partout.

   Les textes de TEXTES sont rangés dans l'ordre d'apparition
   dans l'histoire.

   Lecture des textes : voir src/js/core/i18n.js (fonction t()).
========================================================= */

/* ---------- Valeurs communes (définies une seule fois) ---------- */

// Affiché en majuscules par le CSS (.speaker) ; ailleurs, la casse est celle-ci
const NOM_SERGENT = "Sergent Judy";
const NOM_LILITH = "Lilith";
const TON_HUMAIN = "Maiabey";
const LIVREUR = "Le livreur de croquettes";

// Toujours en minuscules : la saisie du joueur est comparée après toLowerCase().
const MOT_DE_PASSE_PC = "saumon99";
const MOT_DE_PASSE_SITE = "1234";

export const MOTS_DE_PASSE = Object.freeze({
    pc: MOT_DE_PASSE_PC,
    site: MOT_DE_PASSE_SITE
});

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

export const TEXTES = {
    /* ---------- Page ---------- */

    titrePage: "Une Affaire Importante",

    // Libellés pour les lecteurs d'écran (non affichés)
    aria: {
        jeu: "Affaire Lilith, jeu d'enquête",
        accueil: "Accueil",
        avisDisparition: "Avis de disparition de Lilith",
        zoneDialogue: "Zone de dialogue. Clique pour continuer.",
        transition: "Transition",
        appartement: "Appartement de Lilith",
        tableau: "Tableau",
        etagere: "Étagère",
        ordinateur: "Ordinateur",
        fenetre: "Fenêtre",
        frigo: "Frigo",
        canape: "Canapé moelleux",
        sapin: "Sapin de Noël",
        lampeAllumee: "Lampe : allumée, cliquer pour éteindre",
        lampeEteinte: "Lampe : éteinte, cliquer pour allumer",
        connexion: "Connexion à la session",
        ordinateurLilith: "Ordinateur de Lilith",
        reduire: "Réduire",
        fermer: "Fermer",
        precedent: "Précédent",
        parc: "Parc des Pigeons"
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

    /* ---------- Retour dans le jeu (une partie est sauvegardée) ---------- */

    reprise: {
        aria: "Reprendre la partie",
        onglet: "AFFAIRE LILITH",
        tampon: "EN COURS",
        tamponClos: "CLASSÉE",
        titre: "Te revoilà !",
        texte: "Ton dossier est resté ouvert sur le bureau.",
        ou: "Tu en étais à",
        avancement: "Chapitres débloqués : {n} sur {total}",
        continuer: "CONTINUER L'ENQUÊTE ▶",
        chapitre: "CHAPITRES"
    },

    // Le choix des chapitres (au retour, et depuis l'écran de fin)
    sommaire: {
        aria: "Choix du chapitre",
        titre: "Les dossiers",
        sousTitre: "Rouvre un chapitre déjà exploré.",
        retour: "RETOUR",
        ici: "ICI",
        secret: "???",
        effacer: "Effacer la sauvegarde",
        confirmer: "SÛR ? CLIQUE ENCORE",
        verrouille: "Chapitre pas encore débloqué",
        noms: {
            intro: "Le bureau de police",
            appartement: "L'appartement",
            pc: "L'ordinateur de Lilith",
            parc: "Le parc des Pigeons",
            bibliotheque: "La bibliothèque",
            cinema: "Le cinéma",
            metro: "La station abandonnée",
            qg: "L'infiltration",
            direction: "La direction"
        }
    },

    /* ---------- Accueil (haut de l'écran) ---------- */

    accueil: {
        titre: "Une affaire importante",
        sousTitre: "Bureau de Police"
    },

    chapitres: {
        intro: 'INTRODUCTION<br><span class="chapter-number">N° 041</span>',
        partie1: 'PARTIE 1<br><span class="chapter-number">N° 002</span>',
        parc: 'PARC DES PIGEONS'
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
                text: "Elle a disparu ce matin vers 8h. C'est probablement un enlèvement\u00a0!"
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

    /* ---------- Avis de disparition ---------- */

    avis: {
        titre: "AVIS DE DISPARITION",
        // Affiché en majuscules par le CSS
        nom: NOM_LILITH,
        texte: "Disparue ce matin.<br><strong>Enlèvement probable.</strong><br>Si vous l'apercevez, contactez le " + NOM_SERGENT + "."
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
        },
        // Fenêtre et tableau (texte affiché au clic, lumière allumée)
        fenetre: {
            titre: "Fenêtre",
            texte: "Dehors, il neige sur la ville. Les réverbères éclairent la rue vide."
        },
        tableau: {
            titre: "Tableau",
            texte: "Un paysage d'hiver : une lune pâle, des collines couvertes de neige et un ciel rose."
        }
    },

    // Blagues du sapin (lumière allumée)
    blagues: {
        sapin: {
            titre: "Sapin de Noël",
            texte: "Boules rouges et dorées, étoile au sommet. Il est là depuis quand ? Le cadeau en dessous attend toujours qu'on l'ouvre."
        }
    },

    /* ---------- Objets dans le noir (lumière éteinte) ---------- */
    // Le PC et la fenêtre n'ont pas de message dans le noir : ils gardent celui de la lumière allumée.

    obscurite: {
        canape: "Un grand canapé, il a l'air violet ou rose.",
        sapin: "Une grande silhouette pointue, on devine quelques petites choses qui pendent… impossible de voir quoi.",
        tableau: "Un cadre accroché au mur. Impossible de voir ce qu'il représente.",
        etagere: "Il y a plein de livres, tu risques de tout faire tomber si tu y touches sans rien voir.",
        frigo: "Il y a l'air d'avoir un post-it, mais tu ne vois pas ce qui est écrit dessus."
    },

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
            objet: "Objet :"
        },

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

        // Site protégé (Parc des Pigeons)
        site: {
            titre: NOM_SITE,
            consigne: "Espace membre réservé aux chats. Confirme que tu n'es pas un humain :",
            captcha: CAPTCHA,
            // Grille d'images ouverte par la case (façon reCAPTCHA)
            defi: {
                consigne: "Sélectionnez toutes les images montrant des",
                cible: "esclaves",
                aide: "Cliquez sur Valider une fois terminé.",
                valider: "VALIDER",
                reessayer: "Veuillez réessayer.",
                nouveau: "Nouvelles images",
                image: "Image",
                marque: "reCHAPTCHA",
                mentions: "Confidentialité - Conditions"
            },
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
                    image: "assets/images/parc_pigeons.jpg",
                    texte: "Le parc des Pigeons est super ! En pleine ville, il y a de l'herbe, des gros arbres, des bancs et une fontaine qui marche pas. Les pigeons y tiennent régulièrement leurs réunions, chaque matin, sur le banc du milieu."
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
                "Je t'aime, mais ça serait super si tu pouvais arrêter."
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

    /* ---------- Trajet vers le parc (carte) ---------- */

    carte: {
        aria: "Trajet de l'appartement jusqu'au parc",
        depart: "Appartement",
        arrivee: NOM_PARC,
        message: "Vous êtes arrivés à destination",
        bouton: "ENTRER DANS LE PARC ▶",
        // Second trajet : du parc à la bibliothèque
        bibliotheque: "Bibliothèque",
        boutonBibliotheque: "ENTRER DANS LA BIBLIOTHÈQUE ▶",
        ariaBibliotheque: "Trajet du parc jusqu'à la bibliothèque",
        // Troisième trajet : de la bibliothèque au cinéma
        cinema: "Cinéma",
        boutonCinema: "ENTRER AU CINÉMA ▶",
        ariaCinema: "Trajet de la bibliothèque jusqu'au cinéma",
        recherche: NOM_PARC,
        rues: {
            lilas: "Rue du Lilas",
            canal: "Avenue du Canal",
            platanes: "Allée des Platanes",
            victorHugo: "Rue Victor-Hugo",
            sainteAnne: "Boulevard Sainte-Anne",
            erables: "Rue des Érables",
            boulevardPasteur: "Boulevard Pasteur",
            chenes: "Rue des Chênes",
            moulin: "Rue du Moulin",
            voltaire: "Rue Voltaire",
            jaures: "Avenue Jean-Jaurès",
            peupliers: "Rue des Peupliers",
            gambetta: "Rue Gambetta",
            bouleaux: "Rue des Bouleaux",
            seine: "Quai de la Seine",
            berlioz: "Rue Berlioz",
            tilleuls: "Rue des Tilleuls",
            moliere: "Rue Molière",
            foch: "Avenue Foch",
            ruePasteur: "Rue Pasteur",
            gare: "Rue de la Gare",
            descartes: "Rue Descartes",
            marche: "Rue du Marché",
            carnot: "Rue Carnot",
            ecoles: "Rue des Écoles",
            haussmann: "Boulevard Haussmann",
            zola: "Rue Zola",
            cerisiers: "Rue des Cerisiers",
            ampere: "Rue Ampère"
        },

        // Parcs et lacs de la ville
        lieux: {
            cygnes: "Lac des Cygnes",
            roseaux: "Étang aux Roseaux",
            pins: "Lac des Pins"
        }
    },

    /* ---------- Parc : discussion avec Frédéric le pigeon ---------- */

    parc: {
        locuteur: "Frédéric",
        indiceChoix: "Choisis ta réponse...",

        // 1re réplique (Frédéric est petit)
        debut: "Psst ! Par ici, à côté du banc. Oui, en bas. Viens!",

        // 2e réplique : suivie des deux choix
        presentation: "Moi c'est Frédéric. T'as vu mes big bottes jaunes ? T'aimes bien ?",

        // Textes des boutons de choix : TEXTES.parc.choix.slay / affreux
        choix: {
            slay: "SLAY",
            affreux: "Affreux"
        },

        // Répliques qui suivent chaque choix
        suites: {
            slay: [
                "Mais merciiii en fait, c'est toi tu SLAY de fou! Nan mais je t'adore en fait!",
                "Bref, tu es là pour quelque chose ? Je peux t'aider ma vie ?"
            ],
            affreux: [
                "Bah wsh c pas gentil ça... Azy toi enft jsp.",
                "Picore !"
            ]
        },

        // Choix unique, obligatoire, après les répliques des deux branches
        choixChef: "J'ai besoin de parler au chef des pigeons, je cherche Lilith.",

        // Réponse de Frédéric, puis il s'en va chercher le chef
        reponseChef: "Okay ma vie, je vais te le chercher de suite !",
        attente: "...",

        // Le chef revient à la place de Frédéric
        boss: {
            nom: "Boss du parc",
            image: "assets/images/pigeon2.webp",
            texte: "Ménaaan ? Toi ici ? Wsh ça va bien ou quoi ?",

            // Ce que le boss raconte ensuite ; il s'en va à la dernière réplique
            suite: [
                "Lilith ? Si si, je l'ai vue ce matin, et elle avait l'air d'avoir des problèmes.",
                "Un gros écureuil à lunettes noires l'a poussée contre le banc. Il lui a filé un papier en disant « Tu viens, ou ton humain va le regretter. »",
                "Elle a lu le papier, l'a déchiré et l'a jeté dans cette poubelle, puis elle est partie en courant.",
                "Bon, allez moi faut que j'y aille, j'ai plein de trucs à faire ! Genre des pigeonnes à draguer... Ciao !"
            ]
        },

        // La poubelle : à cliquer quand le boss est parti
        poubelle: {
            nom: "Poubelle",
            message: "Tu devrais sûrement récupérer ce papier dans la poubelle..."
        },
        boutonFin: "CONTINUER ▶"
    },

    /* ---------- Fouille de la poubelle : retrouver les morceaux du papier ---------- */

    fouille: {
        aria: "Fouille de la poubelle",
        titre: "Dans la poubelle...",
        consigne: "Fais glisser les déchets pour fouiller le tas. Clique sur un morceau de papier pour le récupérer.",
        morceau: "morceau de papier",
        dechets: {
            banane: "peau de banane",
            conserve: "boîte de conserve",
            arete: "arête de poisson",
            boulePapier: "boule de papier",
            trognon: "trognon de pomme",
            capsule: "capsule",
            chaussette: "chaussette",
            brique: "brique de lait",
            yaourt: "pot de yaourt"
        },
        // {trouves} et {total} sont remplacés par le jeu
        compteur: "Morceaux trouvés : {trouves} / {total}",
        termine: "C'est bon, je les ai tous ! Plus qu'à les assembler.",
        bouton: "RÉASSEMBLER ▶"
    },

    /* ---------- Puzzle : reconstituer le papier déchiré ---------- */

    puzzle: {
        aria: "Reconstitution du papier déchiré",
        morceau: "Morceau {numero}",
        titre: "Reconstitue le papier",
        consigne: "Clique sur un morceau pour le remettre droit. Puis fais-les glisser pour les recoller",
        reussi: "Voilà, le papier est reconstitué, et c'est... Une pub pour du papier toilette ?!!",
        bouton: "CONTINUER ▶"
    },

    // Textes dessinés sur la brochure (voir src/js/scenes/paper/brochure.js)
    brochure: {
        marque: "DOUCEFESSE",
        slogan: "Le papier toilette qui câline vos fesses",
        nouveau: "NOUVEAU !",
        epaisseurs: "7 épaisseurs",
        prix: "2,99 €",
        lot: "les 3 rouleaux",
        accroche: "Tellement doux, on adore !",
        mentions: "Offre valable jusqu'à épuisement des stocks. Ne pas jeter sur la voie publique."
    },

    /* ---------- Judy retourne le papier (le message codé est au dos) ---------- */

    judy: {
        aria: "Judy retourne le papier",

        // Écrit à la main au dos du papier : « RDV MIDI CINEMA » en code Atbash
        messageCode: "IWE NRWR XRMVNZ",

        // Nom affiché pour les pensées du joueur
        narrateur: "Toi (dans ta tête)",

        // `pensee: true` : réflexion du joueur, Judy n'est pas encore là
        // `flip: true`   : le papier se retourne au début de cette réplique
        repliques: [
            { texte: "Bon... Une pub pour du PQ. Est-ce que je dois chercher dans un magasin ? Mais lequel ?", pensee: true },
            { texte: "Ou alors 2,99 €, c'est le montant de la rançon. C'est pas très cher pour un chat...", pensee: true },
            { texte: "Et si « 7 épaisseurs » voulait dire 7 complices ?! Lilith est aux mains d'un gang de rouleaux. Tout s'explique enfin !", pensee: true },
            { texte: "Ouh là... Je vois très bien que t'es bloqué, là. Ça fait dix minutes que tu fixes une pub pour du PQ." },
            { texte: "Franchement, tu réfléchis pas bcp, hein. Donne-moi ça." },
            { texte: "Un papier, ça a DEUX côtés, cher collègue. Regarde !", flip: true },
            { texte: "Tiens tiens... Un message codé ! Et écrit à la main. Là, ça devient sérieux." },
            { texte: "File vite à la bibliothèque, tu trouveras sûrement de quoi décoder ce charabia. Allez, hop hop hop !" }
        ],
        boutonFin: "ALLER À LA BIBLIOTHÈQUE ▶"
    },

    /* ---------- La grande bibliothèque ---------- */

    bibliotheque: {
        aria: "La grande bibliothèque",
        titre: "La grande bibliothèque",
        yAller: "Y ALLER ▶",
        retour: "RETOUR",

        // Un meuble par rayon (`meuble` : dessin et place dans la pièce, voir library.js / library.css). `bonne: true` : le rayon à trouver.
        rayons: [
            { nom: "Romances", meuble: "arche", icone: "💘", texte: "Des passions torrides, des baisers sous la pluie, des ducs torse nu... Magnifique. Mais aucun duc ne sait décoder un message. Ils sont trop occupés à courtiser." },
            { nom: "Dinosaures", meuble: "large", icone: "🦖", texte: "Le T-Rex, le vélociraptor, le diplodocus : des légendes absolues. Mais ils sont morts avant d'avoir inventé le moindre code secret. Et avec des petits bras, écrire, c'est chaud." },
            { nom: "Cuisine", meuble: "buffet", icone: "🍳", texte: "365 recettes de gratin, ça a l'air délicieux ! Très utile ! Mais pas pour décoder ton message..." },
            { nom: "Astrologie", meuble: "pignon", icone: "🔮", texte: "Toutes les connaissances de l'humanité sur l'espace, mais rien sur les codes... Mince !" },
            { nom: "Jardinage", meuble: "escalier", icone: "🌱", texte: "Tailler les rosiers, parler à ses tomates : un art noble. Mais aucune courgette n'a jamais déchiffré quoi que ce soit." },
            { nom: "Décodage de messages codés pour résoudre les enquêtes difficiles", meuble: "ancienne", icone: "🔐", texte: "Des grilles, des alphabets secrets, des méthodes d'espion... C'est ça qu'il me faut !", bonne: true },
            { nom: "Pêche à la carpe", meuble: "caisses", icone: "🎣", texte: "Une école de patience incroyable. Tu pourrais attendre six heures que le message morde à l'hameçon. Il ne mordra pas." },
            { nom: "Tricot", meuble: "ronde", icone: "🧶", texte: "Un point à l'endroit, un point à l'envers : c'est presque un code ! Presque. Tu repartirais avec une jolie écharpe et zéro réponse." }
        ]
    },

    /* ---------- L'étagère du décodage : les livres qui expliquent les codes ---------- */

    etagere: {
        aria: "Le rayon décodage",

        // Un livre par code, chacun avec sa propre logique (scenes/bookPages.js).
        // `code` : la méthode de calcul (scenes/codes.js).
        livres: [
            {
                code: "morse", titre: "Le code Morse", table: "Alphabet Morse international",
                rubriques: [
                    { titre: "Origine", texte: "Mis au point dans les années 1830-1840 par Samuel Morse et Alfred Vail pour le télégraphe électrique. En 1844, un premier message relie Washington à Baltimore." },
                    { titre: "Principe", texte: "Chaque lettre est une combinaison de signaux courts (•) et longs (—). Un trait dure trois fois plus qu'un point. Les lettres les plus fréquentes en anglais, comme E et T, ont les codes les plus courts." },
                    { titre: "Décoder", texte: "À l'écrit, une barre sépare les lettres. Traite un groupe à la fois." },
                    { titre: "Le saviez-vous ?", texte: "Le signal de détresse SOS s'écrit ••• / ——— / •••. Il a été choisi parce qu'il est facile à reconnaître, pas pour les initiales d'une phrase." }
                ]
            },
            {
                code: "braille", titre: "Le braille", table: "Alphabet",
                rubriques: [
                    { titre: "Origine", texte: "Louis Braille, devenu aveugle enfant, met au point son système dans les années 1820. Il se lit du bout des doigts." },
                    { titre: "La cellule", texte: "Chaque lettre occupe une cellule de six points, numérotés de 1 à 6. Seuls certains sont en relief (ici, en noir)." },
                    { titre: "La logique", texte: "De K à T, on reprend A à J en ajoutant le point 3. U, V, X, Y, Z ajoutent les points 3 et 6. Le W, ajouté plus tard, fait exception." }
                ]
            },
            {
                code: "hiero", titre: "Les hiéroglyphes", table: "Alphabet",
                rubriques: [
                    { titre: "Une écriture ancienne", texte: "Utilisés en Égypte à partir d'environ 3200 av. J.-C. En 1822, Champollion les déchiffre grâce à la pierre de Rosette." },
                    { titre: "Sons et idées", texte: "Certains signes notent un son, d'autres une idée. Le tableau ci-contre adapte des signes égyptiens à notre alphabet." }
                ]
            },
            {
                code: "binaire", titre: "Le binaire", table: "Majuscules sur 8 bits",
                rubriques: [
                    { titre: "Définition", texte: "Système de numération à deux chiffres, 0 et 1. Le mathématicien Leibniz en publie une étude en 1703. Les ordinateurs l'utilisent pour tout." },
                    { titre: "Bit et octet", texte: "Un chiffre binaire s'appelle un bit. Huit bits forment un octet, qui suffit à coder une lettre (numéro ASCII)." },
                    { titre: "Lire un octet", texte: "Chaque position a une valeur. On additionne celles où figure un 1 :" }
                ],
                calcul: "64 + 1 = 65, soit la lettre A."
            },
            {
                code: "atbash", titre: "Le code Atbash", table: "Correspondances",
                nature: "ATBASH, n. m. — code qui utilise l'alphabet à l'envers.",
                sens: [
                    "Chaque lettre est remplacée par une autre, toujours la même.",
                    "La première lettre de l'alphabet (A) devient la dernière (Z). La deuxième (B) devient l'avant-dernière (Y), et ainsi de suite.",
                    "Pour coder ou pour décoder un message, on fait exactement la même chose : on échange chaque lettre avec celle d'en face dans le tableau."
                ]
            },
            {
                code: "hexa", titre: "ASCII", table: "Extrait de la table (hexadécimal)", espace: "[espace]",
                rubriques: [
                    { titre: "1. L'ASCII", texte: "American Standard Code for Information Interchange, publié en 1963. Il attribue un numéro de 0 à 127 à chaque caractère : lettres, chiffres, ponctuation." },
                    { titre: "2. La base 16", texte: "L'hexadécimal compte avec seize symboles : 0 à 9, puis A à F. Ainsi 41 vaut 4 × 16 + 1 = 65, le numéro de la lettre A." },
                    { titre: "3. Décoder", texte: "Lis le message par paires de caractères. Chaque paire correspond à une lettre de la table." },
                    { titre: "Remarque", texte: "Les minuscules ont leurs propres numéros : elles commencent à 61 (a)." }
                ]
            }
        ],
        fermer: "✕ REPOSER LE LIVRE",
        question: "Que dit le message ?",
        valider: "VALIDER",
        faux: "Hmm... nan ! Essaie encore.",
        juste: "OMG oui, c'est ça !",

        // La bonne réponse (majuscules, accents, espaces et ponctuation ignorés).
        // À changer en même temps que judy.messageCode.
        reponse: "RDV MIDI CINEMA"
    },

    /* ---------- Le message décodé ---------- */

    messageDecode: {
        aria: "Le message décodé",

        // Écrit sous le message codé, au dos du papier
        traduction: "RDV MIDI CINEMA",

        repliques: [
            "«\u00a0Rendez-vous à midi au cinéma\u00a0» intéressant et très étrange\u00a0!",
            "Tu devrais y aller tout de suite\u00a0! Allez\u00a0! GO GO GO\u00a0!"
        ],
        boutonFin: "ALLER AU CINÉMA ▶"
    },

    /* ---------- Caisse du cinéma : les jumeaux Albert ---------- */

    cinema: {
        aria: "Caisse du cinéma",
        enseigne: "CINÉMA",
        albert: "Albert",

        // Affiche du film de cowboy
        affiche: {
            prenom: "BLANCHE",
            nom: "BELLEGARDE",
            realisation: "UN FILM DE",
            realisateur: "MAIABEY"
        },

        // Stand de pop-corn
        popcorn: {
            enseigne: "POP-CORN",
            prix: "3 €"
        },

        // qui : "albert1" (à gauche) | "albert2" (à droite) | "judy" | "moi" (pensées du joueur)
        // donne : Judy pose les moustaches et le grille-pain sur le comptoir, un par un
        // moustaches : à cette réplique, les jumeaux se mettent les moustaches
        repliques: [
            { qui: "albert1", texte: "Enchanté ! Moi, c'est Albert." },
            { qui: "albert2", texte: "Et moi, c'est Albert. Bonjour\u00a0!" },
            { qui: "albert1", texte: "On est jumeaux." },
            { qui: "albert2", texte: "Jumeaux, oui." },
            { qui: "albert1", texte: "Lilith ? Bien sûr qu'on l'a vue !" },
            { qui: "albert2", texte: "Bien sûr ! Ce midi elle était ici." },
            { qui: "albert1", texte: "Et on sait où elle est partie." },
            { qui: "albert2", texte: "Oui, on sait. Exactement où." },
            { qui: "albert1", texte: "Oh là, doucement. On veut bien te le dire, mais à une condition." },
            { qui: "albert2", texte: "Oui une condition." },
            { qui: "albert1", texte: "On veut deux fausses moustaches\u00a0! On serait tellement beaux avec..." },
            { qui: "albert2", texte: "Et on veut aussi un grille-pain !" },
            { qui: "albert1", texte: "Oui un grille-pain aussi\u00a0! Le nôtre s'est cassé ce matin." },
            { qui: "albert2", texte: "Plus de tartines. Très fâcheux\u00a0! Si tu nous ramènes tout ça on te dira tout\u00a0!" },
            { qui: "moi", texte: "Deux fausses moustaches ET un grille-pain ?! C'est introuvable, ça... Et en plus je perds du temps à parler avec eux." },
            { qui: "judy", texte: "Ça tombe bien\u00a0! J'avais justement ça dans ma poche\u00a0!" },
            { qui: "judy", texte: "Tenez, les jumeaux : deux moustaches et un grille-pain. Servez-vous.", donne: true },
            { qui: "albert1", texte: "Mais merciiii ! Regarde comme je suis beau !", moustaches: true },
            { qui: "albert2", texte: "Très beau ! Et moi, regarde, pareil !" },
            { qui: "albert1", texte: "OK, marché conclu : Ce midi, elle attendait devant la salle 3." },
            { qui: "albert2", texte: "Oui et deux grands costauds sont arrivés. Ils l'ont mise dans un grand sac." },
            { qui: "albert1", texte: "Un sac qui criait «\u00a0Lâchez-moi\u00a0!\u00a0»." },
            { qui: "albert2", texte: "Et puis ils sont partis par la sortie de secours de la salle 3\u00a0!" },
            { qui: "judy", texte: "Plus aucun doute, cher collègue. C'est bien un enlèvement\u00a0! Il faut se dépêcher\u00a0!" }
        ],
        boutonFin: "CONTINUER ▶"
    },

    /* ---------- Hall des salles ---------- */

    hall: {
        aria: "Hall des salles du cinéma",
        film: "Blanche Bellegarde",
        diffusion: "Diffusion en cours",
        salles: { 1: "SALLE 1", 2: "SALLE 2", 3: "SALLE 3", 4: "SALLE 4" },
        toilettes: "TOILETTES",
        consigne: "Les Albert ont parlé de la salle 3...",
        mauvaiseSalle: "Non, les Albert ont dit la salle 3.",
        pasLesToilettes: "Pas maintenant, j'ai une enquête à mener."
    },

    /* ---------- Salle 3 ---------- */

    salle: {
        aria: "Salle 3, vue depuis le fond",
        film: "Film en cours de projection",
        sortie: "SORTIE DE SECOURS"
    },

    /* ---------- Escalier derrière la sortie de secours ---------- */

    escalier: {
        aria: "Un escalier qui descend",
        descendre: "Descendre l'escalier",
        consigne: "Un escalier qui descend... Lilith a été emmenée par là ?"
    },

    /* ---------- Station de métro abandonnée ---------- */

    station: {
        aria: "Station de métro abandonnée",
        // Panneau du prochain métro : avant puis après le puzzle
        ecran: ["PROCHAIN MÉTRO", "STATION HORS SERVICE"],
        destination: "SPÉCIAL",
        arrivee: "Une station abandonnée... Plus personne ne passe ici.",
        zones: {
            tunnel: "Le tunnel sombre",
            board: "Le panneau d'affichage",
            rails: "Les rails",
            bench: "Le banc délabré",
            posters: "Les affiches d'art moderne déchirées",
            door: "La porte de service",
            train: "Monter dans le métro"
        },
        messages: {
            tunnel: "Le tunnel s'enfonce dans le noir. Je ne vais pas y aller à pied.",
            board: "« Station hors service ». Aucun métro ne s'arrêtera ici...",
            rails: "Des rails vides et rouillés. Pas un métro à l'horizon.",
            bench: "Un banc délabré. Depuis quand cette station est-elle abandonnée\u00a0?",
            posters: "Des affiches d'art moderne, toutes déchirées."
        },
        porte: {
            plaque: ["RÉSERVÉ AU", "PERSONNEL"],
            texte: "Une porte de service, réservée au personnel. Elle a l'air verrouillée...",
            forcer: "FORCER LA PORTE",
            retour: "RETOUR"
        },
        forcage: "Allez... on pousse un bon coup !",
        ecranApproche: ["PROCHAIN MÉTRO", "EN APPROCHE"],
        ecranArrivee: ["PROCHAIN MÉTRO", "À QUAI"],
        approche: "Ça gronde dans le tunnel...",
        apres: {
            arrivee: "Un métro ! Il attend à quai.",
            tunnel: "C'est de là qu'est arrivée la rame.",
            board: "« À quai ». Mon aiguillage a marché !",
            rails: "La rame est bien sur ses rails.",
            bench: "Pas le temps de s'asseoir, le métro est là.",
            posters: "Des affiches d'art moderne déchirées. L'expo attendra, le métro est là.",
            door: "Plus rien à faire là-dedans, le métro est arrivé."
        }
    },

    /* ---------- Salle de contrôle du métro ---------- */

    controle: {
        aria: "Salle de contrôle du métro",
        arrivee: "La salle de contrôle ! Ce pupitre doit commander les voies.",
        // Les deux bouts de la ligne
        finArrivee: "ARRIVÉE",
        zones: {
            board: "Le tableau électrique",
            tv: "La télé éteinte",
            exit: "La porte de sortie",
            panel: "Le pupitre de contrôle"
        },
        messages: {
            board: "Le tableau électrique clignote. Au moins, il y a encore du courant.",
            tv: "La télé est cassée. Dommage, j'aurais pu regarder les caméras.",
            exit: "Pas encore : je devrais d'abord faire venir un métro.",
            sortir: "Le métro arrive ! Il faut retourner sur le quai."
        },
        pupitre: "Pupitre des aiguillages",
        consigne: "Fais venir le métro à notre station. Il faudra appuyer au bon moment, pendant qu'il roule !",
        bouton: "Bouton",
        aiguillages: "aiguillages",
        // Noms des impasses (clés = voies de network.js)
        impasses: { garage: "GARAGE", works: "TRAVAUX", depot: "DÉPÔT", rubble: "ÉBOULEMENT", deadTrack: "VOIE MORTE" },
        issue: "SORTIE",
        sortie: "SORTIE",
        ici: "VOUS ÊTES ICI",
        reinitialiser: "RÉINITIALISER",
        retour: "RETOUR",
        reussi: "Métro en approche ! Il est arrivé à notre station."
    },

    /* ---------- Le trajet en métro ---------- */

    rame: {
        aria: "Dans la rame de métro",
        afficheur: "HORS SERVICE",
        enseigne: ["QG DE LA", "MAFIABEY"],
        annonce: "«\u00a0Prochain arrêt\u00a0: QG de la Mafiabey\u00a0»",
        noms: { hamster: "LE CONTRÔLEUR" },
        // `payer: true` : la suite n'arrive qu'après avoir payé
        repliques: [
            { qui: "hamster", texte: "Contrôle des titres de transport\u00a0! Vos tickets, s'il vous plaît." },
            { qui: "hamster", texte: "Vous n'avez pas de ticket\u00a0? C'est une amende de 70\u00a0€.", payer: true },
            { qui: "hamster", texte: "Merci bien\u00a0!" },
            { qui: "hamster", texte: "De toute façon, on ne peut pas acheter de tickets pour cette ligne. Je vous ai bien eu\u00a0! MOUAHAHAHAHAAA\u00a0!" }
        ],
        payer: "PAYER 70 €",
        arrivee: "«\u00a0QG de la Mafiabey, terminus\u00a0»",
        portes: "Les portes s'ouvrent.",
        sortir: "Descendre du métro"
    },

    /* ---------- Le QG de la Mafiabey ---------- */

    qg: {
        noms: { garde: "CEZPIA", moi: "TOI", chef: "???", lilith: "LILITH" },
        infiltration: {
            aria: "Infiltration dans le QG",
            titre: "Infiltration",
            consigne: "Fonce jusqu'au bureau sans rien percuter. Glisse le doigt (ou utilise les flèches) pour éviter les obstacles.",
            commencer: "COMMENCER",
            progression: "Bureau du chef",
            chocs: ["AÏE !", "OUPS !", "OUCH !"],
            repere: "ATTRAPÉ !"
        },
        capture: {
            aria: "Cezpia, le garde",
            badge: "CEZPIA",
            // `sac: true` : on a le sac sur la tête
            repliques: [
            { qui: "garde", texte: "Halte\u00a0! Qu'est-ce que tu fais là\u00a0?" },
            { qui: "moi", texte: "Raté... Un garde. Un très, très gros garde." },
            { qui: "garde", texte: "Tu vas venir avec moi\u00a0! Je prends toutes tes armes et tes moyens de communication." },
            { qui: "garde", texte: "Bouge pas, je te mets un sac sur la tête." },
            { qui: "moi", texte: "Je ne vois plus rien. Je suis vraiment fichu...", sac: true },
            { qui: "moi", texte: "Des pas... Un ascenseur... Une porte qui grince...", sac: true },
            { qui: "garde", texte: "Chef\u00a0? Je vous ai ramené un truc qui rampait dans le couloir.", sac: true }
            ]
        },
        bureau: {
            aria: "Le bureau de la direction",
            plaque: "DIRECTION",
            portraits: ["GRAND-PÈRE", "GRAND-MÈRE"],
            avant: [
            { qui: "chef", texte: "Alors, c'est donc toi celui qui fouilles dans les affaires des autres." },
            { qui: "chef", texte: "L'appartement, le parc, la bibliothèque, le cinéma... Nous t'observions." },
            { qui: "chef", texte: "Tu as même payé une amende de 70\u00a0€ BAHAHAHA trop la loose\u00a0!" },
            { qui: "moi", texte: "Cette voix... Qui est dans ce fauteuil\u00a0?" }
            ],
            revelation: [
            { qui: "moi", texte: "Lilith\u00a0?! Non... Comment c'est possible\u00a0?" },
            { qui: "moi", texte: "C'est toi, la boss de la Mafiabey\u00a0?!" },
            { qui: "lilith", texte: "Pas exactement. Je préfère le terme de «\u00a0directrice générale des affaires opérationnelles\u00a0». «\u00a0Boss\u00a0», ça manque de professionnalisme." },
            { qui: "lilith", texte: "Il faut que je t'avoue tout : l'enlèvement, les indices... Tout ceci était un test. Organisé par la Mafiabey." },
            { qui: "lilith", texte: "Je voulais évaluer tes compétences. Et tu as plutôt réussi." },
            { qui: "lilith", texte: "Ton profil intéresse désormais la Mafiabey. Nous souhaiterions te recruter." },
            { qui: "lilith", texte: "Tu participeras aux espionnages, enlèvements, braquages..." },
            { qui: "lilith", texte: "Et, à terme, tu aideras pour la prise de contrôle du monde\u00a0! MOUAHAHAHAHAHA\u00a0!" },
            { qui: "lilith", texte: "Alors\u00a0? Réfléchis bien. C'est la décision la plus importante de ta vie." }
            ],
            choix: {
                titre: "Le choix décisif",
                oui: "Comptez sur moi. Vive la Mafiabey !",
                non: "Désolé, mais je préfère rester du bon côté de la loi."
            },
            accepte: [
            { qui: "lilith", texte: "Excellent choix. Il me faut juste ton nom, pour établir ta carte de membre." }
            ],
            formulaire: {
                titre: "Nouvelle recrue",
                label: "Ton nom",
                valider: "SIGNER"
            },
            refuse: [
            { qui: "lilith", texte: "Ah. Quel dommage. Un profil si prometteur..." },
            { qui: "lilith", texte: "Tu comprendras que je ne peux pas te laisser repartir avec tout ce que tu sais." },
            { qui: "lilith", texte: "Merci pour ta candidature. Nous ne la conserverons pas." }
            ]
        },
        fin: {
            aria: "Fin du jeu",
            recrue: {
                titre: "Bienvenue dans la famille",
                texte: "Tu fais désormais partie de la Mafiabey. Le monde n'a qu'à bien se tenir."
            },
            carte: {
                titre: "LA MAFIABEY",
                type: "CARTE DE MEMBRE",
                grade: "Membre",
                signature: "Lilith"
            },
            elimine: {
                titre: "ÉLIMINÉ",
                texte: "Tu as voulu rester du bon côté de la loi. Malheureusement la Mafiabey ne pardonne pas."
            },
            mot: "FIN",
            credits: "Un jeu réalisé par Cezpia",
            choix: "REVENIR AU CHOIX",
            chapitres: "REVENIR À UN CHAPITRE"
        }
    }
};
