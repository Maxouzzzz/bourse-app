/* Navigation partagée.
   - injecte la barre du haut (bouton Options) et le cadre du téléphone ;
   - choisit le thème (normal, ou Noël du 15 novembre au 6 janvier) et la première connexion ;
   - associe chaque écran à sa page ;
   - change de page quand on touche un lien d'un autre menu ;
   - propose les anciennes versions de l'appli (une par commit) dans Options.
   Chargé en premier dans chaque page, juste après <body>. */
const RACINE = document.body.dataset.racine || '';
const ECRAN_PAGE = document.body.dataset.ecran || 'Accueil';
const EST_ACCUEIL = ECRAN_PAGE === 'Accueil';

/* Écran → page (chemin depuis la racine du site). Ajouter ici toute nouvelle page. */
const PAGES = {
  "Accueil": "index.html",
  "Parcours": "apprendre/index.html",
  "Carte": "apprendre/carte.html",
  "Serie": "apprendre/serie.html",
  "Profil2": "apprendre/profil.html",
  "Simulation": "simulation/index.html",
  "Entretien": "entretien/index.html"
};

/* Version → préfixe des modèles : A = thème normal (tpl-V1…), C = thème de Noël (tpl-V2…),
   D = première connexion (sur l'accueil normal). Les lettres viennent de la maquette. */
const NUM_VERSION = { A: 1, C: 2, D: 1 };

/* Thème : 'auto' (Noël du 15 novembre au 6 janvier), 'normal' ou 'noel'. Réglable dans Options. */
function themeChoisi() { try { return localStorage.getItem('bourse-theme') || 'auto'; } catch (e) { return 'auto'; } }
function estPeriodeDeNoel(d = new Date()) {
  const m = d.getMonth(), j = d.getDate();
  return (m === 10 && j >= 15) || m === 11 || (m === 0 && j <= 6);
}
function versionDuTheme() {
  const t = themeChoisi();
  return t === 'noel' || (t === 'auto' && estPeriodeDeNoel()) ? 'C' : 'A';
}
/* Première connexion : proposée à l'ouverture de l'accueil tant qu'elle n'a pas été terminée. */
function connexionFaite() { try { return localStorage.getItem('bourse-connexion-faite') === '1'; } catch (e) { return false; } }

/* Écrans proposés dans le menu « Aller à l'écran », par version. */
const SCREENS = {"A": [["V1Accueil", "Accueil"], ["V1Parcours", "Parcours"], ["V1Carte", "Cartes de cours"], ["V1Serie", "Ma série"], ["V1Profil2", "Profil"], ["V1Simulation", "Simulation"], ["V1Entretien", "Entretien"]], "C": [["V2Accueil", "Accueil"], ["V2Parcours", "Parcours"], ["V2Carte", "Cartes de cours"], ["V2Serie", "Ma série"], ["V2Profil2", "Profil"], ["V2Simulation", "Simulation"], ["V2Entretien", "Entretien"]]};
const PROPS = {"V1Accueil": {"moment": "Auto (heure réelle)"}, "V1Parcours": {}, "V1Carte": {}, "V1Serie": {}, "V1Profil2": {}, "V2Accueil": {"moment": "Auto (heure réelle)"}, "V2Parcours": {}, "V2Carte": {}, "V2Serie": {}, "V2Profil2": {}};
const ALIAS = { V1Profil: 'V1Profil2', V2Profil: 'V2Profil2' };

document.body.insertAdjacentHTML('afterbegin', "<header class=\"bar\" style=\"justify-content: space-between\">\n  <span style=\"font: 800 16px 'Inter Tight', Inter, sans-serif; letter-spacing: -0.02em; padding-left: 6px\">Bourse</span>\n  <details class=\"opts\"><summary aria-label=\"Options du prototype\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 7h10M18 7h2M4 17h4M12 17h8\"/><circle cx=\"16\" cy=\"7\" r=\"2\"/><circle cx=\"10\" cy=\"17\" r=\"2\"/></svg><span>Options</span></summary>\n  <div class=\"opts-panel\">\n    <select id=\"theme\" aria-label=\"Thème de l'appli\">\n      <option value=\"auto\">Thème · selon la date</option>\n      <option value=\"normal\">Thème · normal</option>\n      <option value=\"noel\">Thème · Noël</option>\n    </select>\n    <select id=\"version-appli\" aria-label=\"Version de l'appli\" hidden></select>\n    <select id=\"screen\" aria-label=\"Aller à l'écran\"></select>\n    <select id=\"intro\" aria-label=\"Animation d'ouverture\">\n      <option value=\"1\">Intro 1 · Tracé</option>\n      <option value=\"2\">Intro 2 · Ligne de cours</option>\n      <option value=\"3\">Intro 3 · Bougies</option>\n      <option value=\"4\">Intro 4 · Vague violette</option>\n      <option value=\"5\">Intro 5 · Sapin</option>\n      <option value=\"6\">Intro 6 · Traîneau</option>\n      <option value=\"7\">Intro 7 · Cadeau</option>\n    </select>\n    <select id=\"defi\" aria-label=\"Défi du jour\">\n      <option value=\"auto\">Défi · en alternance</option>\n      <option value=\"mot\">Défi · mot du jour</option>\n      <option value=\"rev\">Défi · révision</option>\n      <option value=\"actu\">Défi · actualité</option>\n      <option value=\"none\">Sans défi</option>\n    </select>\n    <button type=\"button\" class=\"ob-launch\" id=\"revoir-connexion\">Revoir la première connexion</button>\n    <button type=\"button\" class=\"replay\" id=\"replay\" aria-label=\"Rejouer l'animation d'ouverture\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12a9 9 0 1 0 3-6.7\"/><path d=\"M3 4v5h5\"/></svg></button>\n    <span class=\"build\">Version du prototype : n°34 · reconnexion</span>\n  </div></details>\n</header>\n<main class=\"viewport\"><div class=\"frame\" id=\"frame\"><div class=\"stage\" id=\"stage\"></div><div class=\"daily-layer\" id=\"daily\"></div><div class=\"ob-layer\" id=\"onboard\"></div><div class=\"splash-layer\" id=\"splash\"></div></div></main>\n<p class=\"hint\">Touche les boutons de l'écran comme dans la vraie appli. Prototype : les données sont des exemples.</p>");
if (!EST_ACCUEIL) ['intro', 'defi', 'replay'].forEach(id => document.getElementById(id)?.remove());

function nomBase(name) { return name.replace(/^V\d/, ''); }
function nomComplet(name) {
  name = ALIAS[name] || name;
  if (!/^V\d/.test(name)) name = 'V' + NUM_VERSION[version] + name;
  return ALIAS[name] || name;
}
function allerPage(base) {
  const p = PAGES[base];
  if (p) location.href = RACINE + p;
}

/* Anciennes versions de l'appli : une par commit, publiées dans versions/ par
   .github/construire_site.py. La liste n'existe que sur le site en ligne (pas en local). */
(function () {
  const liste = document.getElementById('version-appli');
  if (!liste) return;
  fetch(RACINE + 'versions/versions.json')
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(vs => {
      const anciennes = vs.filter(v => !v.actuelle);
      if (!anciennes.length) return;
      liste.innerHTML = '<option value="">Version de l\'appli · actuelle</option>' +
        anciennes.map(v => '<option value="' + v.commit + '">' + v.date + ' · ' + v.titre.replace(/</g, '&lt;') + '</option>').join('');
      liste.hidden = false;
    })
    .catch(() => {});
  liste.addEventListener('change', () => {
    if (liste.value) location.href = RACINE + 'versions/' + liste.value + '/index.html';
  });
})();
