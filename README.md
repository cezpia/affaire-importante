# README (destiné aux LLM, pas aux humains)

<!-- Format: faits denses, chemins exacts, noms de symboles exacts. Langue du jeu: français. Identifiants du code (JS, classes/ids CSS, variables CSS): anglais. Seules les clés de contenu dans TEXTES (src/js/data/textes.js) restent en français. -->

## 0. TL;DR

- Jeu d'enquête point-and-click, statique: HTML + CSS + **modules ES** vanilla. Aucune dépendance, aucun build.
- **Doit être servi en HTTP(S)** (les modules ES sont bloqués en `file://`). Compatible GitHub Pages tel quel (servir la racine du dépôt).
- Lancer en local: `python tools/serve.py 8765` (serveur sans cache, évite les modules JS périmés) puis ouvrir `http://localhost:8765/`. Ajouter `--lan` pour y accéder depuis un téléphone du même réseau (`http://<IP du PC>:8765/`).
- Intrigue: la chatte **Lilith** (humain: **Maiabey**) a disparu à 8h; le joueur est le collègue du **Sergent Judy**. Seul le chapitre 1 est jouable (intro → appartement → faux OS → carte → parc → fouille de la poubelle → puzzle → Judy → bibliothèque → étagère du décodage → message décodé → carte (trajet bibliothèque → cinéma) → cinéma (les jumeaux Albert) → hall des salles → salle 3 → escalier → station de métro abandonnée → salle de contrôle → métro à quai → trajet en métro → QG (infiltration, capture, bureau) → écran de fin).
- Langue du contenu: français familier. **Tous les textes sont dans `src/js/data/textes.js`.**

## 1. Arborescence

```
index.html                     DOM de toutes les scènes (superposées dans #scene / sections sœurs). Un seul <script type="module">.
assets/images/                 policier1, chat1, pigeon1, pigeon2 (.webp sans perte, pixels identiques aux PNG d'origine), parc_pigeons.jpg.
assets/images/trash-can.svg      Poubelle du parc (SVG dessiné à la main: trapèze, nervures penchées), utilisée en fond de `.park-trash`.
assets/images/snow/            tree-cap.svg, roof-cap.svg, bench-cap.svg: chapeaux de neige du parc (SVG étirés par CSS, voir park.css).
assets/fonts/*.woff2           Courier Prime 400/700, Work Sans (variable), Playfair Display (variable), Just Me Again Down Here.
docs/SCENARIO.md               Scénario en format script (textes repris de textes.js; textes.js fait foi).
src/css/main.css               Point d'entrée: @import dans l'ordre de cascade d'origine.
src/css/fonts.css              @font-face vers assets/fonts (plus de base64).
src/css/base.css               Variables :root, reset, .game (+ .is-ready).
src/css/intro.css              Décor du commissariat, UI du haut, personnage, avis de disparition (+ ses media queries).
src/css/dialogue.css           Boîte de dialogue (partagée intro + parc) (+ ses media queries).
src/css/chapter-screens.css    .chapter-screen générique + écran de transition.
src/css/map.css                Carte. | park.css: parc + vent + neige (chapeaux courbes en SVG dans assets/images/snow/: arbres, toits, banc ; plaques au sol = .snow-patch). | apartment.css: pièce, meubles, popups.
src/css/loading.css            Écran de connexion. | os.css: faux OS + effet CRT. Les media queries sont dans le fichier de la scène concernée.
src/css/trash-search.css       Fouille (+ styles de bouton .trash-done-button et bandeau de fin, partagés avec le puzzle et la bibliothèque).
src/css/puzzle.css             Puzzle (morceaux, ombres de groupe, scotch). | judy.css: Judy + papier recto/verso. | library.css: pièce, meubles, popup, version en hauteur.
src/js/main.js                 Racine de composition: crée les scènes et câble l'enchaînement. Aucune logique de jeu.
src/js/core/                   dom.js (byId, h, flushStyles, restartAnimation), i18n.js (t, applyTexts), typewriter.js, scale.js, snow.js.
src/js/data/textes.js          TEXTES + MOTS_DE_PASSE (exports). Données pures, aucune logique.
src/js/scenes/                 intro, transition, apartment, loading, trashSearch (fouille de la poubelle), puzzle (papier déchiré), judy (le message au dos du papier), library (bibliothèque: trouver le bon rayon), hall (portes des salles), theater (salle 3) (un fichier chacun), trashItems.js (dessins SVG des déchets).
src/js/scenes/paper/           config.js (nombre de morceaux), tornPaper.js (formes déchirées), brochure.js (pub DOUCEFESSE), pieceView.js (SVG d'un morceau), index.js (instance partagée).
src/js/scenes/pc/              index.js (bureau, icônes, horloge), windows.js, email.js, trash.js, browser.js, captcha.js (case + grille « esclaves », réussi = gardé toute la partie) + captchaImages.js (9 vignettes SVG, `human: true` = à cocher; textes `TEXTES.os.site.defi`, styles captcha.css).
src/js/scenes/map/             mapData.js (constantes), mapDrawing.js (SVG pur), map.js (scène + animation).
src/js/scenes/park/            park.js (dialogue, pigeon), wind.js (traits de vent, feuilles).
src/js/scenes/metro/            stairs.js (escalier), station.js + stationArt.js (station), control.js + controlArt.js (salle de contrôle), switchPuzzle.js + network.js (aiguillages et métro), ride.js + rideArt.js (trajet en métro, hamster contrôleur `assets/images/hamster1.webp`, textes `TEXTES.rame`).
src/js/scenes/hq/              QG : infiltration.js + runnerArt.js (course façon runner, faux mini-jeu), capture.js + captureArt.js (Cezpia, sac), office.js + officeArt.js (bureau, choix final, revolver et flash), end.js + endArt.js (écran de fin), dialogue.js (boîte de dialogue commune). Textes `TEXTES.qg`, styles `hq.css`, image `assets/images/chat2.webp`.
src/js/core/svgScene.js         décors SVG redessinés à la forme de l'écran + perspective.
tools/serve.py                 Serveur de dev local sans cache (python tools/serve.py 8765).
.editorconfig .gitignore       Conventions d'éditeur (LF, 4 espaces, UTF-8); .claude/ ignoré.
```

## 2. Architecture

- **Contrat de scène**: chaque scène est une fabrique `createXxxScene(callbacks)` qui renvoie `{ open(), close() }` (toutes les scènes, sans exception). Elle reçoit en paramètre ce qu'elle appelle quand elle se termine (`onFinish`, `onUnlock`, `onDone`, `onLeave`, `onEnterPark`, `onContinue`). **Aucune scène n'importe une autre scène.** Le câblage est uniquement dans `src/js/main.js`.
- Enchaînement (défini dans `main.js`): `intro → transition → apartment → loading → pc → map → park → trashSearch → puzzle → judy → map (trajet "bibliotheque") → library → shelf → decoded → map (trajet "cinema") → cinema → hall → theater → stairs → station → control → station (rame à quai) → ride → infiltration → capture → office → end`. Chaque callback appelle `go(étape)` (voir « États et sauvegarde »).
- **États et sauvegarde** (`main.js` + `core/save.js`): `STEPS` liste les étapes (nom → scène + façon de l'ouvrir); `go(étape)` est le seul chemin d'une scène à l'autre (ferme la précédente, sauvegarde, ouvre). `localStorage["affaire-importante.progression"] = { v, step, name?, flags: { captcha, fileRestored }, reached }`. Rien n'est écrit avant la fin du premier chapitre (arrivée à `appartement`). Sauvegardes sans changement de scène: rame appelée (`quai`), choix final affiché (`choix`). Au retour, `scenes/resume.js` propose continuer / choisir un chapitre. `CHAPTERS` (main.js) groupe les étapes; `scenes/chapters.js` montre une fiche par chapitre, scellée tant qu'il n'est pas atteint (`reached`). Styles `save.css`, fondus `core/overlay.js`. L'écran des chapitres permet d'effacer toute la sauvegarde (second clic de confirmation, `core/confirm.js`). Depuis l'écran de fin, choisir un chapitre recharge la page (`sessionStorage`) pour remettre les scènes à neuf. La reprise repart du **début** de l'étape (dialogues et puzzles non enregistrés). Ajouter une scène = l'ajouter à `STEPS` et à un chapitre; renommer des étapes = augmenter `VERSION` dans save.js.
- Modules ES, aucun global. Pas de bundler, imports relatifs avec extension `.js`.
- Visibilité des scènes: classe `.visible` (`#transition`, `#decodedScreen`, `#cinemaScreen`, `#apartment`, `#mapScreen`, `#parkScreen`, `#trashSearchScreen`, `#puzzleScreen`, `#judyScreen`, `#libraryScreen`, `#shelfScreen`, `#hallScreen`, `#theaterScreen`, `#infiltrationScreen`, `#captureScreen`, `#officeScreen`, `#endScreen`) ou attribut `hidden` (`#loading`, `#pcOs`, popups, fenêtres OS). `#scene.chapter-mode` retire le décor du commissariat (posée par `intro.close()`).
- **Textes**: attributs HTML `data-text` (textContent), `data-text-html` (innerHTML, contenu de confiance), `data-text-alt`, `data-text-aria` → chemin pointé dans `TEXTES`. `applyTexts()` est appelé en premier dans `main.js`. `t("a.b.c")` lève `Error("Texte manquant : a.b.c")` si absent.
- **Construction DOM**: `h(tag, props, ...children)` (core/dom.js) remplace les chaînes HTML + innerHTML. innerHTML n'est utilisé que pour du contenu du jeu de confiance (`site.pages.*.texte`, `chapitres.*`, `avis.texte`).
- **Mots de passe**: `MOTS_DE_PASSE.pc = "saumon99"`, `MOTS_DE_PASSE.site = "1234"` (export de textes.js). Comparés avec `trim().toLowerCase()` → toujours en minuscules.
- **Échelle**: `initScale()` applique `zoom` CSS (max 2,2×, base 1200×750); le jeu est révélé via `.game.is-ready` après `document.fonts.ready`. L'appartement utilise l'unité `--u` (1 % de la largeur du cadre) posée par `ResizeObserver`.
- Timers/RAF: chaque scène les annule dans `close()` (loading, map, park, pc clock, trashSearch, puzzle).

## 3. Flux de jeu et solution (spoilers)

1. Intro: dialogues du Sergent (`TEXTES.dialogues.{avant,affichage,apres}`); l'avis apparaît à la 1re réplique de `affichage`, se range à la 1re de `apres` (indices dérivés des longueurs). Dernier clic → `transition`.
2. Appartement (démarre lumière éteinte). Lampe allumée → indices: frigo (saumon), canapé (99), étagère (aliment + nombre). PC: `saumon99`.
3. Connexion (3600 ms) → LilithOS: Corbeille → sélectionner `secret_FINAL_V8.txt` → RESTAURER → icône sur le bureau → Bloc-notes: `1234`.
4. Navigateur → Historique "Parc des Pigeons : emplacement" (ou recherche contenant `pigeon`) → cocher "Je suis un chat" puis choisir les 5 images d'humains dans le captcha (champ mdp désactivé sinon) → mot de passe → menu Emplacement → "Y ALLER".
5. Carte (5000 ms, trajet `ROUTE_PATH`) → "ENTRER DANS LE PARC".
6. Parc: SLAY/Affreux (sans conséquence), puis choix unique "chef des pigeons" (branche Affreux: Frédéric part directement, sans choix) → le Boss arrive, raconte (Lilith, écureuil, papier déchiré jeté dans la poubelle) et part à sa dernière réplique → la boîte de dialogue disparaît, la poubelle `#parkTrash` devient cliquable (classe `dialogue-done` sur `#parkScreen`) → clic = `onFinish` → fouille de la poubelle (`#trashSearchScreen`: tas en vrac, on glisse déchets et morceaux, un clic sur un morceau le prend; 2 morceaux sont cachés sous un gros déchet) → puzzle (`#puzzleScreen`: glisser = déplacer, clic = rotation 90°, aimantation entre voisins, groupes déplacés ensemble) → Judy retourne le papier (`#judyScreen`, message codé en Atbash `TEXTES.judy.messageCode`, solution « RDV MIDI CINEMA ») → bibliothèque `#libraryScreen` (rayons = `TEXTES.bibliotheque.rayons`; la clé `meuble` choisit le dessin/la place du meuble dans `library.js` + `library.css`, `bonne: true` propose Y aller / Retour) → étagère `#shelfScreen` (6 livres titrés, `TEXTES.etagere.livres`; un contenu et une mise en page par livre dans `scenes/bookPages.js`; calculs dans `scenes/codes.js`; réponse attendue `TEXTES.etagere.reponse`, comparée sans casse/accents/ponctuation) → message décodé `#decodedScreen` (`scenes/decoded.js`, `TEXTES.messageDecode`, habillage `judy.css`) → carte `map.open("cinema")` (`TRIPS.cinema` dans `mapData.js`, textes `TEXTES.carte.cinema` / `boutonCinema` / `ariaCinema`) → cinéma `#cinemaScreen` (`scenes/cinema.js` + `cinema.css`; `TEXTES.cinema.repliques` = liste `{ qui: "albert1"|"albert2"|"judy"|"moi", texte, donne? }`; Judy arrive à sa 1re réplique, `donne` pose sur le comptoir, un par un (animation décalée), une moustache, le grille-pain, la 2e moustache; `moustaches` (réplique suivante) les fait passer sur les visages; décor = hall du cinéma (comptoir/caisse, stand de pop-corn, affiche « Blanche Bellegarde » en SVG dans `index.html`, textes `TEXTES.cinema.affiche` / `.popcorn`); les deux Albert (derrière le comptoir) utilisent `axolot1.webp`; dernière réplique : les Albert disent que Lilith est passée par la sortie de secours de la salle 3) → hall `#hallScreen` (`scenes/hall.js` + `hall.css`, `TEXTES.hall`: pièce en perspective façon bibliothèque (murs, tapis rouge, salles 1 et 4 sur les murs latéraux, battants et écrans pivotés par `rotateY` avec point de fuite à 49cqh, 2, 3 et toilettes au fond, mobilier; en hauteur: deux niveaux avec galerie), petits écrans « diffusion en cours »; seule la salle 3 (`TARGET_ROOM`) avance, les autres affichent un message) → salle `#theaterScreen` (`scenes/theater.js` + `theater.css`, `TEXTES.salle`: vue du fond: rideaux, scène, murs, allée; rangées de sièges identiques en perspective créées par `theater.js` (`SEATS_PER_SIDE`, `ROW_COUNT`, `ROW_SPACING`; `--seat-near`, `--horizon`, `--eye` dans `theater.css`), `assets/images/projected_movie.gif` à l'écran, clic sur la sortie de secours) → escalier `#stairsScreen` (clic = descente animée) → station `#stationScreen` (tunnel, panneau, rails, banc, affiches = messages ; les 3 affiches = un seul message ; porte de service = « Forcer la porte » / « Retour ») → salle de contrôle `#controlScreen` (tableau électrique, télé, porte, pupitre = puzzle : des métros vont de l'ARRIVÉE vers la SORTIE ; sorti ou dans une impasse, le métro disparaît et un autre arrive 1 s après ; 6 aiguillages, 3 boutons A-C qui en basculent deux chacun (numéros sur des post-it manuscrits sous les boutons) ; tracé et règles dans `network.js`, `BUTTONS` / `INITIAL` / `SPEED` dans `switchPuzzle.js` ; aucune position fixe ne gagne : B une fois au départ, A après l'aiguillage 1 et avant le 4, C après le 2 et avant le 6) → sortie → station avec rame (`station.open({ arrived: true })`, arrivée depuis le tunnel animée à la première venue seulement), clic sur le métro → trajet `#rideScreen` (annonce, lumières qui sautent, tunnel qui défile, hamster contrôleur, « Payer 70 € », fuite, arrivée, portes ouvertes cliquables) → infiltration `#infiltrationScreen` (course en perspective à 3 couloirs, 3 vies ; impossible sans que ça se voie : après `TRAP_AT`, deux rangées trop rapprochées obligent à traverser d'un bord à l'autre ; on est pris vers 20 % de la jauge) → capture par Cezpia `#captureScreen` → bureau `#officeScreen` (fauteuil retourné, Lilith, choix « accepter » = nom / « refuser » = Lilith sort un revolver, tire, flash blanc) → écran de fin `#endScreen` (carte de membre ou sang, crédit « Un jeu réalisé par Cezpia », retour au choix ou à un chapitre). Textes `TEXTES.escalier` / `.station` / `.controle`, styles `metro.css`.
   - **Nombre de morceaux**: UNIQUEMENT `src/js/scenes/paper/config.js` (`cols`×`rows`). `paper/tornPaper.js` génère les déchirures (aléatoires à graine, chaque bord interne est partagé par deux morceaux voisins donc ne s'emboîte qu'avec le bon), `paper/brochure.js` dessine la brochure DOUCEFESSE (pub papier toilette) pour toute taille, `paper/pieceView.js` découpe un SVG par morceau (défs globales dans un SVG caché).

## 4. Détails utiles par module

- `scenes/intro.js`: `createTypewriter` (18 ms/lettre); clic sur toute la zone `#dialogue` ou Entrée/Espace (focus sur la zone) avance; clic pendant l'écriture = tout afficher.
- `scenes/apartment.js`: `OBJECT_HANDLERS` (par `data-item`), `DARK_MESSAGES` (lumière éteinte; le PC et la fenêtre n'en ont pas), `PopupMode`. Délai 300 ms avant popup sur écran sans survol.
- `scenes/pc/browser.js`: pages `home|results|article|gate|ok`, pile `pageStack` pour ◀. Recherche: égalité exacte avec `entry.query` (insensible à la casse) ou sous-chaîne `pigeon` pour l'entrée `gate`.
- `scenes/map/`: carte 100 % générée (SVG, aléa déterministe `seededRandom`). `fitView()` ajuste le `viewBox` et le facteur `--k` des éléments `.map-echelle`.
- `scenes/park/park.js`: dialogue dynamique (`lines` étendu par `choose()`); lignes avec `choice` ("branch"|"boss"), `exit`, `enter`+`image`, `speaker`. `PIGEON_MOVE_DURATION_MS=1050` doit rester synchronisé avec la transition CSS de `.park-pigeon`.
- `scenes/trashSearch.js`: déchets (`.heap-junk`) et morceaux (`.heap-piece`) glissables, positions en % de `#trashField`; déplacement < 5 px = clic (prend le morceau). `HIDDEN_PIECES=2` morceaux placés sous un déchet de `BIG_ITEMS`. `isolation: isolate` sur `.trash-field` garde le message de fin devant le tas.
- `scenes/puzzle.js`: assemblés = couples qui ont un scotch (`tapes`), créé seulement au dépôt; un groupe ne tourne plus et partage un seul z-index (ombres `.puzzle-piece-shadow` en z pair, morceaux en z impair). Réussi: la brochure se déplace d'un bloc.
- `scenes/judy.js`: répliques `TEXTES.judy.repliques` (`pensee` = joueur seul, Judy hors champ; `flip` = retourne le papier).
- `scenes/library.js`: `FURNITURE` (étagères/livres par `meuble`); en hauteur (`@container (max-aspect-ratio: 1/1)`) la pièce passe sur deux niveaux, placement de chaque meuble dans `library.css`.

## 5. Recettes

- Texte/nom/mot de passe: `src/js/data/textes.js` seulement (constantes du haut pour les valeurs partagées).
- Nouvel email: `TEXTES.emails` (le 1er est le plus récent); mettre à jour "N nouveaux" dans `connexion.lignes`.
- Nouvelle recherche/page: `TEXTES.historique` (`url, siteName, title, text`).
- Nouvel objet d'appartement: bouton `.apt-item[data-item]` dans `index.html`, CSS dans `apartment.css`, entrée dans `OBJECT_HANDLERS` (+ `DARK_MESSAGES`).
- Nouvelle scène à la suite: créer `src/js/scenes/xxx.js` (open/close) + son CSS, sa `<section>` dans `index.html`, ses textes; câbler dans `main.js` (remplacer `end.open(result)` du `onEnd` de `office`); **voir les pièges ci-dessous**.
- Nouveau rayon de bibliothèque: entrée dans `TEXTES.bibliotheque.rayons` + nouvelle clé `meuble` dans `FURNITURE` et `.library-case--xxx` dans `library.css` (vue large ET en hauteur).
- Nouveau CSS: fichier dédié + `@import` dans `src/css/main.css` (l'ordre compte).

## Pièges connus

- Le décor de l'intro (enfants de `#scene` marqués `.intro-only`) est masqué par `.scene.chapter-mode` (`apartment.css`). Tout nouvel élément de décor de l'intro doit porter cette classe; les scènes n'ont rien à déclarer.
- Les classes CSS sont globales: `.trash-item` appartient à la corbeille du faux OS (`os.css`); la fouille utilise `.heap-*`.
- Le jeu est agrandi par `zoom`: pour tout glisser-déposer, convertir les pixels écran (`getBoundingClientRect().width / offsetWidth`, ou positions en %).
- Zone de clic des formes irrégulières: `pointer-events: none` sur la boîte, réactivé sur le dessin SVG.
- `backdrop-filter` (scotch) ne floute plus rien si un parent a un `filter`.
- Windows 10 n'affiche pas les emojis récents (ex. 🫖 🪴).

## 6. Vérifications faites / non faites

- Parcours complet testé dans un navigateur (serveur `python -m http.server`) via script: intro, appartement (lampe, popups, mdp faux/juste), connexion, email, corbeille, bloc-notes, navigateur, captcha, site, carte, parc (choix + Boss), carton final. Aucune erreur console.
- Fouille, puzzle, Judy, bibliothèque: testés au cas par cas avec des événements simulés (bibliothèque aussi en 375×812). Pas de vrai appareil tactile.
- **Non testé**: format téléphone des scènes autres que la bibliothèque, rendu pixel par pixel comparé à l'ancienne version, mobile (≤700 px), drag des fenêtres OS, navigateurs autres que celui du Claude desktop (Chromium).
- Aucun test automatisé, linter ni package.json.

## 7. Dette connue

- `TEXTES`: clés de contenu en français (`dialogues.avant`, `os.corbeille`…), référencées par les attributs `data-text*` du HTML. Conservé volontairement: c'est le vocabulaire du contenu.
- Images restantes non optimisées: `parc_pigeons.jpg` (lossy, non recompressé).
- `zoom` CSS (non standard historiquement) pour l'agrandissement; le remplacer par `transform: scale` changerait la mise en page.
- Aucun test automatisé, linter ni package.json.
- Pistes narratives non exploitées: pigeon chez le livreur, mentions légales du site ("données récupérées"), cadeau sous le sapin, Boss qui connaît le joueur.
