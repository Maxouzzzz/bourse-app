# Bourse — l'appli pour apprendre la finance

Application mobile (en français) pour apprendre la finance avec des cartes, des bases jusqu'aux sujets avancés.
Trois menus :

| Menu | Dossier | Qui s'en occupe |
|---|---|---|
| **Apprendre** (parcours, cartes de cours) | `apprendre/` | l'ami de Maximilien, dans sa propre discussion Claude |
| **Simulation** (investir de l'argent fictif) | `simulation/` | Maximilien, discussion « Simulation » |
| **Entretien** (préparer les entretiens en finance) | `entretien/` | Maximilien, discussion « Entretien » |

Le site est **100 % statique** (HTML, CSS, JavaScript, sans outil de construction) et publié avec **GitHub Pages** :
https://maxouzzzz.github.io/bourse-app/

---

## ⚠️ Règles de travail (à lire avant toute modification)

Ces règles valent pour les humains **et** pour Claude. Si tu es Claude et qu'on t'ouvre dans une discussion pour travailler sur ce dépôt, applique-les sans qu'on te le redise.

1. **Une discussion = un dossier.** Chaque discussion travaille sur **un seul** dossier : `apprendre/`, `simulation/` ou `entretien/`. Elle ne modifie aucun fichier en dehors de ce dossier. Si tu ne sais pas quel est ton dossier, demande-le avant de commencer.
2. **Les fichiers communs sont protégés.** `commun/`, `index.html`, `profil.html`, `serie.html` et ce `README.md` sont partagés par tout le monde. **On prévient avant de les modifier** : dis à l'utilisateur ce que tu veux changer et pourquoi, et attends son accord (il en parlera aux autres). Si ton dossier a besoin d'un style ou d'une fonction, commence par l'écrire **dans ton dossier**.
3. **On commence toujours par récupérer la dernière version :**
   ```bash
   git pull --rebase origin main
   ```
4. **On termine toujours en envoyant ses modifications :**
   ```bash
   git add <ton-dossier>/
   git commit -m "simulation : ajoute l'écran d'achat d'une action"
   git pull --rebase origin main
   git push origin main
   ```
   Messages de commit : en français, préfixés par le dossier (`apprendre :`, `simulation :`, `entretien :`, `commun :`).
5. **Petits envois fréquents.** Mieux vaut plusieurs petits commits qu'un gros en fin de semaine : moins de conflits.
6. **En cas de conflit** au `pull` : si le conflit est dans ton dossier, résous-le ; s'il touche un autre dossier ou `commun/`, ne choisis pas à la place des autres : garde leur version et préviens l'utilisateur.
7. **Toujours des chemins relatifs** (`../commun/style.css`, `carte.html`), jamais `/commun/...` : le site est servi depuis `/bourse-app/`, un chemin qui commence par `/` casserait sur GitHub Pages.
8. **Pas d'outil de construction** : pas de npm, pas de framework, pas de fichier à compiler. Ce qui est dans le dépôt est exactement ce qui est mis en ligne.
9. **Tester avant d'envoyer** : ouvrir la page dans un navigateur, vérifier qu'il n'y a pas d'erreur dans la console et que les liens marchent (y compris la barre d'onglets en bas).

---

## Structure

```
index.html          Accueil (menu principal) : intro, défi du jour, courbe d'XP, modules
profil.html         Profil, médailles, niveaux                    (commun)
serie.html          Série de jours (tasses de chocolat / flammes)  (commun)
commun/             Partagé par toutes les pages — prévenir avant de modifier
  style.css         Couleurs (variables CSS), typo, cadre du téléphone, petits composants
  config.js         Réglages : saison de Noël, intro, défi du jour, données de démo, prénom
  donnees.js        Données de l'utilisateur (XP, série, progression, médailles…) dans le navigateur
  moteur.js         Moteur de rendu des écrans + mise à l'échelle
  noel.css/.js      Neige, guirlande, tasses de chocolat (activables/désactivables)
  intro.css/.js     Animations d'ouverture (accueil uniquement)
  defi.css/.js      « Le défi du jour » (accueil uniquement)
apprendre/          Menu Apprendre
  contenu.js        Niveaux, chapitres et cartes (lu aussi par l'accueil et le profil)
  index.html        Parcours (étapes du niveau)
  carte.html        Cartes d'un chapitre : carte.html?chapitre=action
simulation/         Menu Simulation — index.html est une page de départ à remplacer
entretien/          Menu Entretien  — index.html est une page de départ à remplacer
.nojekyll           Indique à GitHub Pages de servir les fichiers tels quels
```

Navigation : la barre d'onglets en bas mène à `index.html` (Apprendre/Accueil), `simulation/index.html`, `entretien/index.html` et `profil.html`. Les nouvelles pages d'un menu vont dans le dossier de ce menu.

---

## Comment est faite une page

Chaque écran est dessiné à la taille d'un téléphone, **390 × 844 px**. `commun/moteur.js` le met ensuite à l'échelle pour remplir l'écran (et l'affiche dans un cadre de téléphone sur ordinateur). Une page a toujours cette forme :

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Ma page · Bourse</title>
  <link rel="stylesheet" href="../commun/style.css">
  <link rel="stylesheet" href="../commun/noel.css">
  <style> /* styles propres à la page */ </style>
</head>
<body>
<template id="ecran">
  <div style="position: relative; width: 390px; height: 844px; overflow: hidden; background: #0A0B0D; color: #F2F3F5">
    <h1 class="titre-page">Bonjour {{ prenom }}</h1>
    <sc-if value="{{ aDesActions }}"><p>Tu as {{ nbActions }} actions.</p></sc-if>
    <sc-for list="{{ actions }}" as="a">
      <div>{{ a.nom }} : {{ a.prix }} €</div>
    </sc-for>
    <button class="bouton bouton-principal" onClick="{{ acheter }}">Acheter</button>
  </div>
</template>
<script src="../commun/config.js"></script>
<script src="../commun/moteur.js"></script>
<script src="../commun/noel.js"></script>
<script>
class Ecran extends Appli.Ecran {
  constructor(props) { super(props); this.state = { actions: [] }; }
  valeurs() {
    const actions = this.state.actions;
    return {
      prenom: CONFIG.utilisateur.prenom,
      actions,
      aDesActions: actions.length > 0,
      nbActions: actions.length,
      acheter: () => this.setState({ actions: actions.concat({ nom: 'LVMH', prix: 612 }) })
    };
  }
}
Appli.monter(Ecran);
</script>
</body>
</html>
```

Le modèle (`<template id="ecran">`) comprend :

| Écriture | Effet |
|---|---|
| `{{ nom }}` / `{{ carte.titre }}` | insère une valeur renvoyée par `valeurs()` (texte ou attribut) |
| `<sc-if value="{{ x }}">…</sc-if>` | affiché seulement si `x` est vrai |
| `<sc-for list="{{ liste }}" as="el">…</sc-for>` | répété pour chaque élément ; `{{ el.champ }}`, `{{ $index }}` |
| `onClick="{{ fonction }}"` | appelle une fonction renvoyée par `valeurs()` |
| `this.setState({ … })` | met à jour l'état et redessine l'écran |

Pas de calcul à l'intérieur des `{{ }}` : on calcule dans `valeurs()` et on renvoie le résultat.
Ce n'est pas obligatoire : une page d'un menu peut aussi être écrite en HTML/JS classique, tant qu'elle garde la taille 390 × 844, les styles de `commun/style.css` et la barre d'onglets.

**Couleurs** : utiliser les variables de `commun/style.css` (`var(--vert)`, `var(--rouge)`, `var(--surface)`…). Vert = hausse / action principale, rouge = baisse / erreur, fond très sombre.

**Barre d'onglets** : copier le `<nav>` d'une page existante (par exemple `simulation/index.html`) et adapter les chemins relatifs et l'onglet actif (couleur `#2BD67B`, `font-weight: 600`).

---

## Données de l'utilisateur (`commun/donnees.js`)

Pas de serveur : tout est enregistré dans le navigateur (`localStorage`, clé `bourse-donnees`). Chaque appareil a donc ses propres données. Les pages chargent `commun/donnees.js` après `moteur.js` (et `apprendre/contenu.js` avant lui quand elles ont besoin du parcours) ; toute écriture enregistre et redessine l'écran.

| Lire | Écrire |
|---|---|
| `Donnees.xp()`, `Donnees.niveau()` (niveau actuel, suivant, part 0–1) | `Donnees.gagnerXP(10)` |
| `Donnees.serie()`, `Donnees.record()`, `Donnees.gels()`, `Donnees.palier()` | `Donnees.carteLue(idChapitre, index)` |
| `Donnees.indice(7)` (indice XP jour par jour : ouverture / clôture) | `Donnees.repondre(idChapitre, index, juste, xp)` |
| `Donnees.etapes()` (chapitres avec leur état : fait, en cours, verrouillé) | `Donnees.terminerChapitre(idChapitre, nbQuestions)` |
| `Donnees.medailles()`, `Donnees.fiches()`, `Donnees.reglages()` | `Donnees.regler('objectif', 10)` |
| `Donnees.defiDuJour()` | `Donnees.repondreDefi(type, reponse, xp, fiche)` |

Règles actuelles :
- **XP** : +10 par bonne réponse à une question de carte (une seule fois par question), +5 ou +10 pour le défi du jour.
- **Indice XP** (graphique de l'accueil) : monte de l'XP gagnée dans la journée, baisse de 3 % pour un jour passé sans activité, d'où les bougies rouges.
- **Série** : un jour compte s'il y a eu une activité (carte lue, question, défi). Un jour manqué est couvert automatiquement par un **gel** s'il en reste ; on gagne un gel tous les 7 jours de série (2 au maximum).
- **Niveaux** (profil) : seuils d'XP de `Donnees.NIVEAUX`. **Médailles** : calculées par `Donnees.medailles()`.
- **Défi du jour** : un par jour (mot du jour → révision → actualité en alternance), ouvert automatiquement à la première visite de la journée tant qu'il n'est pas fait ; le point vert du calendrier disparaît une fois fait. Le mot du jour s'ajoute aux fiches.

Au premier lancement, l'appli démarre avec des **données de démonstration** identiques aux maquettes (240 XP, 4 jours de série, chapitres 1 et 2 faits). Pour repartir à zéro : `donneesDemo: false` dans `commun/config.js`, ou ajouter `?reinitialiser=vide` à l'adresse d'une page (`?reinitialiser` tout court remet la démo).

Pour une nouvelle fonction (par exemple un portefeuille pour la Simulation), mieux vaut garder ses données dans son dossier (`simulation/donnees.js`, clé `localStorage` à part) que modifier `commun/donnees.js`. Si l'XP doit bouger, utiliser `Donnees.gagnerXP()`.

---

## Contenu du parcours (`apprendre/contenu.js`)

Les niveaux, chapitres et cartes sont décrits dans `apprendre/contenu.js`. Un chapitre sans `cartes` est affiché « bientôt » et verrouillé ; dès qu'on lui ajoute des cartes, il devient jouable dans l'ordre du parcours. Pour l'instant seul le chapitre « Qu'est-ce qu'une action ? » a ses cartes (celles des maquettes). Chaque carte a une `vue` qui correspond à un bloc `<sc-if value="{{ vues.<vue> }}">` de `apprendre/carte.html`.

---

## Saison de Noël

Les décorations sont regroupées dans `commun/noel.css` et `commun/noel.js` et se pilotent dans `commun/config.js` :

```js
saison: 'auto'   // 'auto' = du 15 novembre au 6 janvier, 'noel' = toujours, 'normal' = jamais
```

Pendant la saison : guirlande et neige sur chaque écran, tasses de chocolat chaud à la place des flammes de série, intros de Noël (sapin, traîneau, cadeau), défi du jour aux couleurs de Noël. Hors saison, tout revient à la version normale automatiquement. Seuls les noms des paliers de série (« Chocolat chaud », « Guimauves grillées »…) restent écrits en dur dans `serie.html` et `profil.html` ; à renommer si on veut d'autres noms hors saison.

Ne pas ajouter de neige ou de guirlande à la main dans une page : `noel.js` s'en charge.

---

## Tester en local

Ouvrir directement `index.html` dans un navigateur suffit. Pour être au plus près de GitHub Pages :

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000/
```

L'intro ne se joue qu'une fois par onglet : ouvrir un nouvel onglet pour la revoir.

---

## Mise en ligne

GitHub Pages publie automatiquement la branche `main` (dossier racine) à chaque `push`. Compter une à deux minutes avant que la nouvelle version apparaisse.
