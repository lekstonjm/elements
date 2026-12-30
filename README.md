# Les Éléments d’Euclide — à la manière d’Oliver Byrne

Jeu éducatif pour construire et démontrer les propositions des *Éléments*,
livre après livre :

- **Livre I** (48 propositions) : du triangle équilatéral (I.1) au **théorème
  de Pythagore** (I.47) et à sa **réciproque** (I.48) ;
- **Livre II** (14 propositions) : l’« algèbre géométrique », où les produits
  sont des rectangles et les carrés des carrés, jusqu’à la section dorée
  (II.11) et la quadrature d’une figure rectiligne (II.14) ;
- **Livre III** (37 propositions) : le cercle — centre, cordes, tangentes,
  angles inscrits, segments semblables, puissance d’un point (III.35–37) ;
- **Livre IV** (16 problèmes) : les figures inscrites et circonscrites — cercle
  inscrit et circonscrit, carré, triangle d’or (IV.10), pentagone, hexagone et
  pentédécagone ;
- **Livre V** : les rapports d’Eudoxe. Les grandeurs sont des barres de
  couleur et leurs multiples des rangées de copies. Trois **expériences** sur
  la balance des équimultiples ouvrent le livre (le côté et la diagonale, le
  même rapport, un plus grand rapport), puis les 25 propositions ; V.1, V.2,
  V.3 et V.5 ont un prolongement par récurrence ;
- **Livre VI** (commencé) : les figures semblables. Théorèmes VI.1 à VI.8,
  VI.14 à VI.17, VI.19 à VI.24, VI.31 (Pythagore pour toutes les figures),
  VI.32 et VI.33 (les angles comme les arcs) ; problèmes VI.9 (le tiers),
  VI.10 à VI.13 (couper semblablement, troisième, quatrième et moyenne
  proportionnelles), VI.18 (figure semblable) et VI.30 (extrême et moyenne
  raison). VI.25 à VI.29 (application des aires) sont admises pour l’instant.

La direction artistique
reprend l’édition d’Oliver Byrne (1847). Les figures sont faites de traits
épais rouges, jaunes, bleus et noirs, et les démonstrations s’écrivent avec des
**pictogrammes tirés de la figure** au lieu de lettres.

## Jouer

Le jeu est une page web statique, sans dépendance ni compilation :

```sh
npm start          # ou : python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

Il faut passer par un serveur, car les modules ES ne se chargent pas en `file://`.

En ligne : **https://lekstonjm.github.io/elements/** (GitHub Pages, déployé
automatiquement à chaque push sur `main`).

## Deux sortes de niveaux

**Problèmes** (à la manière d’Euclidea / GeoGebra) : on construit la figure
demandée avec les seuls instruments d’Euclide.

- Instruments de départ : *Point*, *Droite* (Post. 1), *Prolonger* (Post. 2) et
  *Cercle* (Post. 3). Le compas se referme dès qu’on le lève.
- Chaque problème résolu ajoute un instrument : triangle équilatéral (I.1),
  compas qui garde son ouverture (I.2), bissectrice (I.9), milieu (I.10),
  perpendiculaire (I.12), report d’angle (I.23), parallèle (I.31),
  parallélogramme égal à un triangle (I.42), application sur une droite (I.44),
  carré (I.46), centre d’un cercle (III.1), tangente (III.17), cercles inscrit
  et circonscrit (IV.4, IV.5), pentagone (IV.11).
- La construction est vérifiée une seconde fois après avoir déplacé un peu les
  données. Une figure tracée « à l’œil » est donc refusée.
- Coups comptés et comparés à Euclide, indices progressifs, annulation, zoom
  (molette) et déplacement (glisser).

**Théorèmes** : la démonstration se déroule étape par étape, en pictogrammes à
la manière de Byrne.

- Pour chaque égalité, on choisit le morceau de figure qui manque. Survoler un
  pictogramme le fait ressortir sur la figure.
- On choisit ensuite sa **justification** : définition, postulat, notion commune,
  hypothèse ou proposition déjà établie.
- Certaines étapes demandent de construire sur la figure : prolonger les côtés
  (I.5), mener une parallèle (I.32), décrire les trois carrés (I.47)…
- I.4 se démontre par une **superposition animée**.

- **Mode difficile** (case « Difficile » en haut de l’écran) : plus de listes de
  choix, il faut désigner le morceau qui manque **directement sur la figure**
  (un nouveau toucher au même endroit passe au morceau suivant), puis **citer
  la raison** parmi toutes celles dont on dispose, sans aide.
- Les raisonnements par l’absurde (I.6, 7, 14, 19, 25, 27, 39, 40…) sont
  marqués : les étapes faites sous la supposition à réfuter sont bordées de
  pointillés rouges.

Toutes les propositions des livres présents sont jouées. Une démonstration ne
peut citer que des propositions antérieures, comme chez Euclide.

Progression et étoiles sont enregistrées dans le navigateur (`localStorage`). Le
*mode enseignant* du sommaire débloque tout.

## Organisation du code

| Fichier | Rôle |
|---|---|
| `js/geom.js` | géométrie plane : vecteurs, intersections, découpage |
| `js/scene.js` | modèle de construction (objets dépendants), vérification des objectifs |
| `js/tools.js` | instruments (postulats et propositions-outils) |
| `js/board.js` | planche SVG : saisie, aperçu, annulation, zoom |
| `js/render.js` | rendu « Byrne » de la figure et des pictogrammes |
| `js/proof.js` | déroulé d’une démonstration |
| `js/game.js`, `js/main.js` | écrans, sommaire, progression |
| `js/data/levels.js`, `levels2.js` | **les niveaux** du Livre I (données) |
| `js/data/book2.js` … `book6.js` | les niveaux des livres II à VI (`book5b.js` : V.7 à V.25, `book6b.js` : la suite du VI) |
| `js/balance.js` | la balance d’Eudoxe (expériences du Livre V) |
| `js/data/reasons.js` | définitions, postulats, notions communes, énoncés |

### Ajouter une proposition

Tout se passe dans `js/data/levels.js` (ou `levels2.js`).

- **Problème** : on donne les données (`given`), le nombre de coups d’Euclide
  (`par`), une fonction `goal(Q)` qui reconnaît la figure attendue, et des indices.
- **Théorème** : on donne les points, les éléments colorés (`S` segment,
  `A` angle, `T` polygone, `C` cercle ; un élément peut être la somme de
  `parts`) et les étapes. Dans les textes, `[id]` affiche un pictogramme,
  `[?id:leurre1,leurre2]` crée une case à remplir, et `[R]` / `[2R]` affichent
  un ou deux angles droits. Pour le Livre II, `Q(droite)` est le carré d’une
  droite et `Rc(d1, d2)` le rectangle compris sous deux droites : ils
  n’ont pas de tracé propre et se dessinent en pictogrammes. Pour le Livre III,
  `Ar(centre, début, fin)` est un arc, parcouru dans le sens direct. Une étape `absurd: true` est faite sous une
  supposition que la démonstration réfute.

## Tests

```sh
npm test
```

Les tests :

- résolvent chaque problème avec ses seuls instruments, en au plus le nombre de
  coups d’Euclide ;
- vérifient qu’une construction approximative est refusée ;
- recalculent sur la figure **chaque égalité affirmée** dans les démonstrations
  (longueurs, angles, aires), égalités comme inégalités, sauf sous une
  supposition réfutée ;
- contrôlent qu’aucun leurre n’est juste par accident ;
- vérifient que chaque étape de construction peut se faire avec l’outil proposé.

## Installation (application)

`manifest.webmanifest`, `icons/` et `sw.js` rendent le site installable sur téléphone et ordinateur (« Ajouter à l’écran d’accueil » / « Installer l’application ») et jouable hors ligne : le service worker sert le réseau d’abord, le cache sinon.
