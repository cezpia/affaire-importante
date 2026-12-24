# README_FOR_LLM

<!-- Destiné aux LLM qui travaillent sur le code. Faits denses, chemins et noms de symboles exacts. Le README humain est README.md. -->

> ⚠️ Contient toute la solution et la fin du jeu.

**Sommaire** : [1. En bref](#1-en-bref) · [2. Règles](#2-règles-de-travail) · [3. Lancer](#3-lancer-et-vérifier) · [4. Où modifier quoi](#4-où-modifier-quoi) · [5. Architecture](#5-architecture) · [6. Parcours](#6-parcours-et-solution) · [7. Scènes en détail](#7-scènes-en-détail) · [8. Recettes](#8-recettes) · [9. Pièges](#9-pièges) · [10. Limites](#10-vérifications-et-dette)

## 1. En bref

- Jeu d'enquête point-and-click : HTML + CSS + **modules ES** vanilla. Aucune dépendance, aucun build, aucun `package.json`.
- Histoire : la chatte **Lilith** (humain : **Maiabey**) a disparu ; le joueur est le collègue du **Sergent Judy**. L'histoire est jouable jusqu'à ses deux fins (9 chapitres). Lilith dirige en fait la Mafiabey.
- Langue du jeu : français familier. **Tous les textes sont dans `src/js/data/textes.js`** (`docs/SCENARIO.md` les reprend en script ; `textes.js` fait foi).
- Identifiants du code (JS, classes et ids CSS, variables) en anglais ; seules les clés de contenu de `TEXTES` sont en français.
- Publié par GitHub Pages depuis la racine de `main` : <https://cezpia.github.io/affaire-importante/>.

## 2. Règles de travail

- Ne **jamais** commiter ni pousser sans ordre explicite.
- Ne changer que ce qui est demandé.
- Les décors doivent être soignés.
- Les codes de triche restent tous dans `src/js/dev/` (ignoré par git). Le jeu doit marcher sans ce dossier.
- Fins de ligne : LF dans le dépôt (`.gitattributes`, `.editorconfig`) ; certaines copies de travail sont en CRLF, les préserver en éditant par script.

## 3. Lancer et vérifier

```
python tools/serve.py 8765          # cet ordinateur seulement
python tools/serve.py 8765 --lan    # aussi les téléphones du même réseau
```

- Le jeu **doit être servi en HTTP(S)** : les modules ES sont bloqués en `file://`.
- `tools/serve.py` envoie `Cache-Control: no-store` et ne sert aucun dossier caché. Le laisser tourner sur le port 8765.
- En ligne, GitHub Pages garde les fichiers 10 minutes en cache (`max-age=600`).
- Les outils de `src/js/dev/` ne sont importés que si l'adresse est locale (`LOCAL_HOSTS` dans `main.js`).
- Vérifier dans un navigateur : console sans erreur, vue large **et** téléphone (375×812).

## 4. Où modifier quoi

| Besoin | Fichier |
|---|---|
| Texte, nom, mot de passe, réponse d'énigme | `src/js/data/textes.js` |
| Ordre des scènes, étapes, chapitres | `src/js/main.js` (`STEPS`, `CHAPTERS`) |
| DOM des scènes | `index.html` (scènes superposées : `#scene` et sections sœurs ; un seul `<script type="module">`) |
| Style d'une scène | `src/css/<scène>.css`, importé par `src/css/main.css` (l'ordre compte) |
| Variables de couleur et de police, reset | `src/css/base.css` (`fonts.css` pour les `@font-face`) |
| Sauvegarde | `src/js/core/save.js`, `scenes/resume.js`, `scenes/chapters.js`, `css/save.css` |
| Outils communs | `src/js/core/` |
| Images | `assets/images/` (neige : `snow/*.svg`) |

`src/js/core/` : `dom.js` (`byId`, `h`, `flushStyles`, `restartAnimation`), `i18n.js` (`t`, `applyTexts`), `typewriter.js`, `scale.js`, `snow.js`, `svgScene.js` (décors SVG redessinés à la forme de l'écran + perspective), `save.js`, `overlay.js` (fondus des écrans de sauvegarde), `confirm.js` (bouton à deux clics).

Dossiers de scènes sous `src/js/scenes/` : `pc/` (faux OS), `map/`, `park/`, `paper/` (papier déchiré), `metro/`, `hq/` (QG). Les autres scènes tiennent en un fichier.

CSS partagés : `dialogue.css` (intro et parc), `chapter-screens.css` (`.chapter-screen` et transition), `trash-search.css` (définit aussi `.trash-done-button` et le bandeau de fin du puzzle et de la bibliothèque). Les media queries sont dans le fichier de la scène concernée.

## 5. Architecture

### Scènes

- Chaque scène est une fabrique `createXxxScene(callbacks)` qui renvoie au moins `{ open(), close() }`.
- Elle reçoit ce qu'elle appelle en se terminant (`onFinish`, `onUnlock`, `onDone`, `onLeave`…).
- **Aucune scène n'en importe une autre** (hors modules d'un même dossier) : tout le câblage est dans `main.js`.
- Chaque scène annule ses timers et `requestAnimationFrame` dans `close()`.

### Enchaînement

- `STEPS` associe un nom d'étape à une scène et à sa façon de l'ouvrir.
- `go(étape, data)` est le **seul** chemin d'une scène à l'autre : il ferme la précédente, sauvegarde, ouvre.

### Sauvegarde

- `localStorage["affaire-importante.progression"] = { v, step, name?, flags: { captcha, fileRestored }, reached }`.
- `reached` = rang du chapitre le plus avancé dans `CHAPTERS`.
- Rien n'est écrit avant la fin du premier chapitre (arrivée à `appartement`).
- Deux sauvegardes se font sans changer de scène : rame appelée (`quai`), choix final affiché (`choix`).
- La reprise repart du **début** de l'étape : dialogues et puzzles en cours ne sont pas enregistrés.
- Au retour, `resume.js` propose de continuer ou de choisir un chapitre. `chapters.js` montre une fiche par chapitre, scellée tant qu'il n'est pas atteint, et permet d'effacer la sauvegarde (deux clics).
- Choisir un chapitre depuis l'écran de fin recharge la page (`sessionStorage`) pour remettre les scènes à neuf.
- Renommer des étapes = augmenter `VERSION` dans `save.js`.

### Textes et DOM

- Attributs HTML `data-text` (textContent), `data-text-html` (innerHTML), `data-text-alt`, `data-text-aria` → chemin pointé dans `TEXTES`. `applyTexts()` est appelé en premier dans `main.js`.
- `t("a.b.c")` lève `Error("Texte manquant : a.b.c")` si la clé manque.
- `h(tag, props, ...children)` construit le DOM. `innerHTML` seulement pour du contenu du jeu (`site.pages.*.texte`, `chapitres.*`, `avis.texte`).

### Affichage

- Visibilité d'une scène : classe `.visible`, ou attribut `hidden` (`#loading`, `#pcOs`, popups, fenêtres de l'OS).
- `#scene.chapter-mode` (posée par `intro.close()`) masque le décor du commissariat.
- `initScale()` applique un `zoom` CSS (max 2,2×, base 1200×750) ; le jeu apparaît (`.game.is-ready`) après `document.fonts.ready`. L'appartement utilise l'unité `--u` (1 % de la largeur du cadre).

## 6. Parcours et solution

| Chapitre (`id`) | Étapes | Ce que le joueur fait |
|---|---|---|
| Bureau de police (`intro`) | `intro`, `transition` | Écoute le Sergent ; l'avis de disparition apparaît puis se range |
| Appartement (`appartement`) | `appartement` | Allume la lampe, trouve les indices : frigo (saumon), canapé (99), étagère |
| Ordinateur (`pc`) | `connexion`, `pc` | Mot de passe `saumon99` ; restaure `secret_FINAL_V8.txt` (code `1234`) ; site des pigeons : captcha puis `1234`, « Y ALLER » |
| Parc (`parc`) | `city`, `parc`, `fouille`, `puzzle`, `judy` | Parle aux pigeons, fouille la poubelle, recolle la brochure ; message en Atbash au dos : « RDV MIDI CINEMA » |
| Bibliothèque (`bibliotheque`) | `carte-biblio`, `biblio`, `etagere`, `decode` | Trouve le rayon, décode avec les 6 livres (`TEXTES.etagere.reponse`) |
| Cinéma (`cinema`) | `carte-cinema`, `cinema`, `hall`, `salle` | Jumeaux Albert, salle 3, sortie de secours |
| Station abandonnée (`metro`) | `escalier`, `metro`, `controle`, `quai`, `rame` | Force la porte, puzzle d'aiguillages, prend le métro |
| Infiltration (`qg`) | `infiltration`, `capture` | Course piégée, capture par Cezpia |
| Direction (`direction`) | `bureau`, `choix`, `recrue` / `elimine` | Accepter (signer d'un pseudo → carte de membre) ou refuser (mort) |

Mots de passe : `MOTS_DE_PASSE` dans `textes.js`, comparés après `trim().toLowerCase()` (donc toujours en minuscules).

## 7. Scènes en détail

### Intro, appartement

- `intro.js` : machine à écrire 18 ms par lettre ; clic sur `#dialogue` ou Entrée/Espace avance ; un clic pendant l'écriture affiche tout. L'avis apparaît à la 1re réplique de `dialogues.affichage` et se range à la 1re de `dialogues.apres`.
- `apartment.js` : démarre lumière éteinte. `OBJECT_HANDLERS` (par `data-item`), `DARK_MESSAGES` (le PC et la fenêtre n'en ont pas), `PopupMode`. 300 ms avant la popup sur écran sans survol.

### Ordinateur (`pc/`)

- `index.js` (bureau, icônes, horloge), `windows.js`, `email.js`, `trash.js`, `browser.js`, `captcha.js` + `captchaImages.js` (9 vignettes SVG, `human: true` = à cocher ; textes `TEXTES.os.site.defi`).
- Navigateur : pages `home|results|article|gate|ok`, pile `pageStack` pour ◀. Recherche : égalité exacte avec `entry.query` (sans casse), ou sous-chaîne `pigeon` pour l'entrée `gate`.
- Le mot de passe du site reste désactivé tant que « Je suis un chat » et les 5 images d'humains ne sont pas faits.

### Carte et parc

- `map/` : carte entièrement générée en SVG (`seededRandom`) ; `fitView()` ajuste le `viewBox` et `--k`. Trajets dans `mapData.js` (`TRIPS`).
- `park/park.js` : `lines` est étendu par `choose()` ; une ligne peut avoir `choice` (`branch`|`boss`), `exit`, `enter` + `image`, `speaker`. `PIGEON_MOVE_DURATION_MS = 1050` doit suivre la transition CSS de `.park-pigeon`. SLAY/Affreux est sans conséquence ; sur la branche Affreux, Frédéric part sans choix.
- À la fin des répliques du Boss, `#parkTrash` devient cliquable (classe `dialogue-done`).

### Fouille, puzzle, Judy

- `trashSearch.js` : déchets `.heap-junk`, morceaux `.heap-piece`, positions en % de `#trashField` ; moins de 5 px de déplacement = clic. `HIDDEN_PIECES = 2` morceaux sous un déchet de `BIG_ITEMS`. Dessins dans `trashItems.js`.
- Nombre de morceaux : **uniquement** `paper/config.js` (`cols` × `rows`). `tornPaper.js` (déchirures à graine), `brochure.js` (pub DOUCEFESSE), `pieceView.js` (un SVG par morceau), `index.js` (instance partagée).
- `puzzle.js` : glisser = déplacer, clic = rotation 90°, aimantation. Sont assemblés les couples avec un scotch (`tapes`) ; un groupe ne tourne plus et partage un z-index (ombres en z pair, morceaux en z impair).
- `judy.js` : répliques `TEXTES.judy.repliques` (`pensee` = joueur seul ; `flip` = retourne le papier). Message codé : `TEXTES.judy.messageCode`.

### Bibliothèque

- `library.js` : rayons `TEXTES.bibliotheque.rayons` ; `meuble` choisit le dessin et la place (`FURNITURE` + `library.css`), `bonne: true` propose Y aller / Retour. En hauteur (`@container (max-aspect-ratio: 1/1)`), deux niveaux.
- `shelf.js` : 6 livres (`TEXTES.etagere.livres`), une mise en page par livre dans `bookPages.js`, calculs dans `codes.js`. Réponse comparée sans casse, accents ni ponctuation ; à changer avec `judy.messageCode`.
- `decoded.js` : message décodé (`TEXTES.messageDecode`, habillage `judy.css`).

### Cinéma

- `cinema.js` : `TEXTES.cinema.repliques` = `{ qui: "albert1"|"albert2"|"judy"|"moi", texte, donne? }`. Judy arrive à sa 1re réplique ; `donne` pose sur le comptoir une moustache, le grille-pain, la 2e moustache ; la réplique `moustaches` les met sur les visages. Albert = `axolot1.webp`. Affiche « Blanche Bellegarde » en SVG dans `index.html`.
- `hall.js` : pièce en perspective (`rotateY`, point de fuite à 49cqh ; en hauteur, deux niveaux avec galerie). Seule la salle 3 (`TARGET_ROOM`) avance.
- `theater.js` : sièges en perspective (`SEATS_PER_SIDE`, `ROW_COUNT`, `ROW_SPACING` ; `--seat-near`, `--horizon`, `--eye` dans `theater.css`), `projected_movie.gif` à l'écran, clic sur la sortie de secours.

### Métro (`metro/`, `metro.css`)

- `stairs.js` : clic = descente animée. `station.js` + `stationArt.js` : les 3 affiches forment un seul message ; porte de service → « Forcer la porte ».
- `control.js` + `controlArt.js` : le pupitre ouvre le puzzle (`switchPuzzle.js` : `BUTTONS`, `INITIAL`, `SPEED` ; tracé et règles dans `network.js`). Des métros vont de l'ARRIVÉE à la SORTIE ; 6 aiguillages, 3 boutons A, B, C qui en basculent deux chacun.
- Solution : aucune position fixe ne gagne. B une fois au départ, A après l'aiguillage 1 et avant le 4, C après le 2 et avant le 6.
- Retour à quai : `station.open({ arrived: true })` (arrivée animée la première fois seulement). `ride.js` + `rideArt.js` : hamster contrôleur (`hamster1.webp`), « Payer 70 € », fuite (`TEXTES.rame`).

### QG (`hq/`, `hq.css`, `TEXTES.qg`)

- `infiltration.js` + `runnerArt.js` : faux mini-jeu à 3 couloirs et 3 vies. Impossible à gagner sans que ça se voie : après `TRAP_AT`, deux rangées trop proches obligent à traverser ; on est pris vers 20 % de la jauge.
- `capture.js` : Cezpia et le sac. `office.js` : fauteuil, Lilith, choix final ; refus = revolver et flash. `dialogue.js` : boîte commune.
- `end.js` : carte de membre (inclinaison au pointeur et au doigt) ou sang, crédit « Un jeu réalisé par Cezpia », retour au choix ou à un chapitre. Image `chat2.webp`.

## 8. Recettes

- **Texte** : `textes.js` seulement (constantes du haut pour les valeurs partagées).
- **Nouvel email** : `TEXTES.emails` (le 1er est le plus récent) et « N nouveaux » dans `connexion.lignes`.
- **Nouvelle recherche** : `TEXTES.historique` (`url, siteName, title, text`).
- **Objet d'appartement** : bouton `.apt-item[data-item]` dans `index.html`, CSS, entrée dans `OBJECT_HANDLERS` (et `DARK_MESSAGES`).
- **Rayon de bibliothèque** : entrée dans `TEXTES.bibliotheque.rayons`, clé dans `FURNITURE`, `.library-case--xxx` (large **et** en hauteur).
- **Nouvelle scène** : `scenes/xxx.js`, son CSS (`@import` dans `main.css`), sa `<section>`, ses textes ; dans `main.js`, l'ajouter à `STEPS` **et** à un chapitre de `CHAPTERS`.

## 9. Pièges

- Tout élément de décor de l'intro doit porter `.intro-only`, sinon il reste visible dans les chapitres suivants.
- Les classes CSS sont globales : `.trash-item` est à la corbeille du faux OS, la fouille utilise `.heap-*`.
- Le jeu est agrandi par `zoom` : pour un glisser-déposer, convertir les pixels écran (`getBoundingClientRect().width / offsetWidth`) ou positionner en %.
- Forme irrégulière cliquable : `pointer-events: none` sur la boîte, réactivé sur le dessin SVG.
- Geste au doigt sur un élément : `touch-action: none`, sinon le navigateur le prend pour un défilement.
- `backdrop-filter` ne floute plus rien si un parent a un `filter`.
- Windows 10 n'affiche pas les emojis récents (🫖, 🪴).

## 10. Vérifications et dette

- Aucun test automatisé ni linter. Les scènes ont été vérifiées au cas par cas dans un navigateur Chromium, souvent avec des événements simulés.
- Non vérifié : une partie complète d'une traite, les autres navigateurs, le format téléphone de toutes les scènes.
- Clés de `TEXTES` en français, référencées par les `data-text*` du HTML : volontaire.
- `parc_pigeons.jpg` n'est pas optimisée.
- `zoom` CSS pour l'agrandissement : le remplacer par `transform: scale` changerait la mise en page.
- Pistes narratives non exploitées : pigeon chez le livreur, mentions légales du site (« données récupérées »), cadeau sous le sapin, Boss qui connaît le joueur.
