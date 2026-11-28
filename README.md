# Bourse — l'appli pour apprendre la finance

Application mobile en français pour apprendre la finance avec des cartes, s'entraîner avec de l'argent fictif et préparer ses entretiens.
Le site est **100 % statique** (HTML, CSS et JavaScript, sans outil de construction) et publié avec **GitHub Pages** depuis la branche `main`.

| Menu | Dossier | Qui | Discussion Claude |
|---|---|---|---|
| **Apprendre** (parcours, cartes de cours, série, profil) | `apprendre/` | l'ami de Maximilien | sa discussion « Apprendre » |
| **Simulation** (investir de l'argent fictif) | `simulation/` | Maximilien | discussion « Simulation » |
| **Entretien** (préparer les entretiens en finance) | `entretien/` | Maximilien | discussion « Entretien » |

---

## Règles de travail (à lire avant toute modification)

Ces règles valent pour les humains **et** pour Claude. **Si tu es Claude** et qu'on t'ouvre dans une discussion pour travailler sur ce dépôt, applique-les sans attendre qu'on te les rappelle.

### 1. Une discussion = un dossier
Chaque dossier de menu (`apprendre/`, `simulation/`, `entretien/`) a **sa propre discussion**, et une discussion **ne modifie que son dossier**.
- Au début de la discussion, identifie ton dossier. Si ce n'est pas clair, **demande-le** avant de toucher à quoi que ce soit.
- Ne crée, ne modifie et ne supprime **aucun fichier en dehors de ton dossier**, même pour « réparer » quelque chose chez les autres. Si tu vois un problème ailleurs, signale-le à l'utilisateur.

### 2. On prévient avant de modifier `commun/` ou `index.html`
`commun/`, `index.html`, `.github/` et ce `README.md` sont partagés par tout le monde.
- **Avant** de les modifier : explique à l'utilisateur ce que tu veux changer et pourquoi, puis **attends son accord explicite**. Il préviendra les autres.
- Dans le message de commit, préfixe `commun :` et décris le changement pour que les autres le voient.
- Si ton menu a besoin d'un style ou d'une fonction, écris-le d'abord **dans ton dossier** (dans ta page ou dans un fichier `ton-dossier/xxx.js`). On ne le déplace dans `commun/` que si plusieurs menus en ont besoin.
- Exception déjà prévue : pour ajouter une nouvelle page à ton menu, il faut une ligne dans `PAGES` de `commun/navigation.js`. Demande quand même l'accord, c'est une ligne.

### 3. On commence toujours une séance en récupérant la dernière version
```bash
git checkout main
git pull --rebase origin main
```
Si le dépôt n'est pas encore sur la machine : `git clone https://github.com/Maxouzzzz/bourse-app.git`.

### 4. On termine toujours une séance en envoyant ses modifications
```bash
git add <ton-dossier>/                  # seulement ton dossier
git commit -m "simulation : ajoute l'écran d'achat d'une action"
git pull --rebase origin main          # récupère ce que les autres ont envoyé entre-temps
git push origin main
```
- Messages de commit en français, préfixés par le dossier : `apprendre :`, `simulation :`, `entretien :` ou `commun :`.
- Ne jamais forcer l'envoi (`git push --force`) : cela effacerait le travail des autres.
- Plusieurs petits envois valent mieux qu'un gros : moins de conflits.

### 5. En cas de conflit
Si `git pull --rebase` signale un conflit :
- dans **ton** dossier : résous-le, puis `git add` et `git rebase --continue` ;
- dans **un autre** dossier ou dans `commun/` / `index.html` : ne choisis pas à la place des autres. Garde **leur** version, termine le rebase et préviens l'utilisateur.

### 6. Contraintes techniques (GitHub Pages)
- **Uniquement des fichiers statiques** : HTML, CSS, JS. Pas de npm, pas de framework, rien à compiler. Ce qui est dans le dépôt est exactement ce qui est mis en ligne.
- **Toujours des chemins relatifs** : `../commun/style.css`, `carte.html`. Jamais `/commun/...` : le site est servi depuis `https://maxouzzzz.github.io/bourse-app/`, un chemin qui commence par `/` casserait.
- **Tester avant d'envoyer** : ouvrir la page dans un navigateur, vérifier qu'il n'y a pas d'erreur dans la console et que les liens marchent (barre d'onglets en bas comprise), avec le thème normal **et** le thème de Noël (menu Options → Thème).

---

## Structure

```
index.html              Accueil et menu principal (écran d'accueil, intros, défi du jour, première connexion)
commun/                 Partagé : prévenir avant de modifier
  couleurs.css          Couleurs et polices (variables CSS) à utiliser dans les nouvelles pages
  style.css             Styles partagés : barre du prototype, cadre du téléphone, intros, défi, connexion, Noël
  navigation.js         Barre du haut, cadre du téléphone, table écran → page (PAGES), changement de page
  moteur.js             Moteur des écrans : modèles, {{ }}, sc-if, sc-for, thèmes, mise à l'échelle
  intro.js              Animations d'ouverture (accueil uniquement)
  defi.js               « Le défi du jour » (accueil uniquement)
  connexion.js          Première connexion, proposée à l'ouverture (accueil uniquement)
apprendre/              Menu Apprendre
  index.html            Parcours (étapes du niveau)
  carte.html            Cartes de cours d'un chapitre
  serie.html            Ma série de jours
  profil.html           Profil (onglet « Profil » de la barre du bas)
simulation/             Menu Simulation
  index.html            Page de départ « en préparation », à remplacer
entretien/              Menu Entretien
  index.html            Page de départ « en préparation », à remplacer
.github/                Publication : prévenir avant de modifier
  workflows/pages.yml   Publie le site à chaque envoi sur main
  construire_site.py    Ajoute au site une copie de chaque ancien commit (versions/)
.nojekyll               Demande à GitHub Pages de servir les fichiers tels quels
```

## Thème normal, thème de Noël et première connexion

L'appli a **deux thèmes**, tous deux sombres :
- **normal** : fond noir, vert (c'était la version A de la maquette) ;
- **Noël** : guirlande, neige, sapin, intros et défi du jour de Noël (c'était la version C).

Par défaut le thème suit la date : **Noël du 15 novembre au 6 janvier**, normal le reste de l'année. Le bouton **Options** (en haut à droite) permet de forcer un thème (`Thème · normal` / `Thème · Noël`) ; le choix est gardé dans le navigateur (`localStorage`, clé `bourse-theme`).

**Première connexion** : à la première ouverture de l'accueil, l'appli joue l'intro puis le parcours de première connexion (compte, prénom, niveau, objectifs, rythme, rappel). Une fois terminé, il ne revient plus (clé `bourse-connexion-faite`) et la première carte s'ouvre. Pour le revoir : Options → **Revoir la première connexion**.

Options permet aussi d'aller directement à un écran et, sur l'accueil, de choisir l'intro, le type de défi du jour et de rejouer l'intro.

Chaque écran a donc **un modèle par thème** : `tpl-V1Nom` (normal) et `tpl-V2Nom` (Noël). Quand tu crées un écran, fais au minimum `tpl-V1Nom` ; pour `tpl-V2Nom`, tu peux copier le V1 en attendant (la neige et la guirlande se dessinent dans le modèle, voir ceux de l'accueil).

Dans le code, les thèmes gardent les lettres de la maquette : `version` vaut `'A'` (normal), `'C'` (Noël) ou `'D'` (première connexion en cours).

## Comment est faite une page

Chaque écran est dessiné à la taille d'un téléphone, **390 × 844 px** ; `commun/moteur.js` le met à l'échelle de l'écran. Exemple complet d'une page de menu (`simulation/index.html`) :

```html
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Simulation · Bourse</title>
<!-- liens Google Fonts : les recopier depuis une page existante -->
<link rel="stylesheet" href="../commun/couleurs.css">
<link rel="stylesheet" href="../commun/style.css">
</head>
<body data-racine="../" data-ecran="Simulation">
<script src="../commun/navigation.js"></script>

<template id="tpl-V1Simulation">
  <div style="width: 390px; height: 844px; overflow: hidden; background: var(--fond); color: var(--texte); font-family: var(--police)">
    <h1>Mon portefeuille : {{ total }} €</h1>
    <sc-if value="{{ vide }}"><p>Aucune action pour l'instant.</p></sc-if>
    <sc-for list="{{ lignes }}" as="l"><div>{{ l.nom }} : {{ l.prix }} €</div></sc-for>
    <button type="button" onClick="{{ acheter }}">Acheter</button>
    <a href="Carte.dc.html">Ouvrir les cartes</a>
    <!-- barre d'onglets : copier le <nav> d'une page du même thème et changer l'onglet actif -->
  </div>
</template>
<!-- tpl-V2Simulation : la même page pour le thème de Noël -->

<script src="../commun/moteur.js"></script>
<script>
CLS["V1Simulation"] = class extends DCLogic {
  constructor(p) { super(p); this.state = { lignes: [] }; }
  renderVals() {
    const lignes = this.state.lignes;
    return {
      lignes,
      vide: lignes.length === 0,
      total: lignes.reduce((s, l) => s + l.prix, 0),
      acheter: () => this.setState({ lignes: lignes.concat({ nom: 'LVMH', prix: 612 }) })
    };
  }
};
demarrer();
</script>
</body>
</html>
```

Points importants :
- `data-racine` vaut `""` à la racine et `"../"` dans un dossier de menu. `data-ecran` est le nom de l'écran sans le préfixe `V1`/`V2`.
- L'ordre des scripts compte : `navigation.js` juste après `<body>`, puis les modèles, puis `moteur.js`, puis tes écrans, puis `demarrer()`.

| Dans un modèle | Effet |
|---|---|
| `{{ nom }}`, `{{ carte.titre }}` | insère une valeur renvoyée par `renderVals()` (texte ou attribut) |
| `<sc-if value="{{ x }}">…</sc-if>` | affiché seulement si `x` est vrai |
| `<sc-for list="{{ liste }}" as="el">…</sc-for>` | répété pour chaque élément ; `{{ el.champ }}`, `{{ $index }}` |
| `onClick="{{ fonction }}"` | appelle une fonction renvoyée par `renderVals()` |
| `this.setState({ … })` | met à jour l'état et redessine l'écran |
| `<a href="Nom.dc.html">` | va à l'écran `Nom` dans le thème en cours (`Accueil`, `Parcours`, `Carte`, `Serie`, `Profil`, `Simulation`, `Entretien`, `Defi`) ; s'il est dans une autre page, la page s'ouvre |

Pas de calcul à l'intérieur des `{{ }}` : on calcule dans `renderVals()` et on renvoie le résultat.

**Ajouter une page à un menu** : créer `ton-dossier/nouvelle.html` sur le modèle ci-dessus (`data-ecran="Nouvelle"`, modèles `tpl-V1Nouvelle`…), puis ajouter `Nouvelle: 'ton-dossier/nouvelle.html'` dans `PAGES` de `commun/navigation.js` (avec accord, règle 2). Pour qu'elle apparaisse dans le menu Options, l'ajouter aussi à `SCREENS`.

**Couleurs** : utiliser les variables de `commun/couleurs.css` (`var(--vert)`, `var(--rouge)`, `var(--surface)`, `var(--orange)`…). Vert = hausse et action principale, rouge = baisse et erreur.

**Données** : pas de serveur. Ce qu'on veut garder se met dans `localStorage`, avec une clé propre à son menu (`simulation-…`, `entretien-…`) pour ne pas écraser celles des autres. Les données affichées pour l'instant sont des exemples.

---

## Tester en local

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000/
```
Ouvrir directement `index.html` dans le navigateur marche aussi. L'intro ne se joue qu'une fois par onglet : ouvrir un nouvel onglet, changer de thème ou utiliser « Rejouer » (Options) pour la revoir.

## Mise en ligne

Réglage à faire une fois dans les réglages du dépôt sur GitHub : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
Ensuite, à chaque `push` sur `main`, l'action « Publier le site » (`.github/workflows/pages.yml`) met le site à jour en une à deux minutes : https://maxouzzzz.github.io/bourse-app/
Pour suivre une publication : onglet **Actions** du dépôt.

## Anciennes versions (une par commit)

À chaque publication, `.github/construire_site.py` ajoute au site une copie de **chaque commit** de `main` qui contient un `index.html`, dans `versions/<commit>/` (par exemple `versions/3a67ef4/index.html`), et leur liste dans `versions/versions.json`.
- Dans l'appli, **Options → Version de l'appli** permet d'ouvrir n'importe quelle ancienne version.
- Dans une ancienne version, un bandeau en bas à gauche permet de passer à une autre version ou de revenir à la **version actuelle**.
- Ces copies n'existent que sur le site en ligne : en local, la liste n'apparaît pas. Rien à faire de son côté : il suffit de faire des commits avec des messages clairs, ce sont eux qui s'affichent dans la liste.
- Un ancien commit est montré tel qu'il était : ses données enregistrées dans le navigateur peuvent se mélanger avec celles de la version actuelle (même `localStorage`).
