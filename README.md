# Une Affaire Importante 🐾

Un jeu d'enquête en point-and-click, à jouer directement dans le navigateur.

Une enquête policière importante t'attend. Le Sergent Judy a besoin d'un collègue : fouille, observe, recoupe les indices et va au bout de l'affaire.

**▶ [Jouer en ligne](https://cezpia.github.io/affaire-importante/)**

## Au programme

- Une enquête en plusieurs chapitres
- Des énigmes, des codes à déchiffrer et quelques mini-jeux
- Des décors dessinés à explorer
- Plusieurs fins

## Comment jouer

- **Clique** (ou touche) les personnages et les objets pour avancer.
- Certains éléments se **glissent** avec la souris ou le doigt.
- Fonctionne sur ordinateur et sur téléphone, sans rien installer.

## Sauvegarde

À partir de la fin du premier chapitre, la progression est enregistrée dans ton navigateur. En revenant, tu peux reprendre où tu en étais ou rejouer un chapitre déjà débloqué. Rien n'est envoyé sur un serveur.

## Lancer le jeu chez soi

Il faut [Python 3](https://www.python.org/). Dans le dossier du projet :

```
python tools/serve.py
```

Puis ouvre <http://localhost:8765/>. Pour jouer depuis un téléphone connecté au même réseau, ajoute `--lan` et ouvre `http://<adresse de l'ordinateur>:8765/`.

Ouvrir `index.html` par un double-clic ne fonctionne pas : le navigateur bloque alors le code du jeu.

## Côté technique

HTML, CSS et JavaScript, sans bibliothèque ni étape de compilation.

| Dossier | Contenu |
|---|---|
| `src/js/` | Le code, une partie par scène |
| `src/js/data/textes.js` | Tous les textes du jeu |
| `src/css/` | Les styles |
| `assets/` | Images et polices |
| `docs/SCENARIO.md` | Le scénario |
| `README_FOR_LLM.md` | La documentation détaillée du code |

⚠️ `docs/SCENARIO.md` et `README_FOR_LLM.md` dévoilent les solutions et la fin.

## Crédits

Un jeu réalisé par **Cezpia**.
