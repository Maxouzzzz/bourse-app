/* ==========================================================================
   commun/donnees.js — les données de l'utilisateur, gardées dans le navigateur
   (localStorage, clé « bourse-donnees »). Pas de serveur : chaque appareil a ses données.
   ⚠️ Fichier commun : prévenir les autres avant de le modifier (voir README).

   Lecture   : Donnees.xp(), Donnees.serie(), Donnees.niveau(), Donnees.medailles()…
   Écriture  : Donnees.gagnerXP(10), Donnees.carteLue(), Donnees.chapitre(id)…
   Toute écriture enregistre et redessine l'écran (Appli.rafraichir).

   Réinitialiser : ajouter ?reinitialiser à l'adresse d'une page
   (?reinitialiser=vide pour repartir de zéro, sinon données de démonstration).
   ========================================================================== */
(function () {
  'use strict';
  const CLE = 'bourse-donnees';
  const VERSION = 1;

  // ── Dates (jours locaux au format AAAA-MM-JJ)
  const deux = (n) => String(n).padStart(2, '0');
  const jour = (d) => { d = d || new Date(); return d.getFullYear() + '-' + deux(d.getMonth() + 1) + '-' + deux(d.getDate()); };
  const enDate = (k) => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const decaler = (k, n) => { const d = enDate(k); d.setDate(d.getDate() + n); return jour(d); };
  const ecart = (a, b) => Math.round((enDate(b) - enDate(a)) / 864e5);

  // ── Règles
  const NIVEAUX = [
    { n: 1, t: 'Curieux', xp: 0, perk: '' },
    { n: 2, t: 'Épargnant', xp: 100, perk: '' },
    { n: 3, t: 'Apprenti investisseur', xp: 200, perk: '' },
    { n: 4, t: 'Investisseur', xp: 300, perk: 'Débloque la Simulation' },
    { n: 5, t: 'Analyste', xp: 500, perk: '' },
    { n: 6, t: 'Trader', xp: 800, perk: 'Débloque les Entretiens' },
    { n: 7, t: 'Gérant de portefeuille', xp: 1200, perk: '' },
    { n: 8, t: "Banquier d'affaires", xp: 1800, perk: '' },
    { n: 9, t: 'Stratège', xp: 2500, perk: '' },
    { n: 10, t: 'Légende de la Bourse', xp: 3500, perk: 'Tasse dorée sur ton profil' }
  ];
  // Paliers de série (noms de Noël ; hors saison commun/noel.js redessine des flammes)
  const PALIERS = [
    { name: 'Tasse tiède', range: '1–2 j', min: 1, color: '#FFD24A', inner: '#FFF3C4', tint: '#2A2410' },
    { name: 'Chocolat chaud', range: '3–6 j', min: 3, color: '#F5A524', inner: '#FFE3A8', tint: '#2A1E0C' },
    { name: 'Chocolat fumant', range: '7–29 j', min: 7, color: '#FF5A3C', inner: '#FFC2B3', tint: '#2E1510' },
    { name: 'Chantilly', range: '30–99 j', min: 30, color: '#4C8DFF', inner: '#CFE0FF', tint: '#111C30' },
    { name: 'Guimauves grillées', range: '100–364 j', min: 100, color: '#A77BFF', inner: '#E6DAFF', tint: '#1E1630' },
    { name: 'Chocolat légendaire', range: '365 j +', min: 365, color: '#F6F4EF', inner: '#FFD24A', tint: '#26241F' }
  ];
  const BAISSE_INACTIF = 0.03;   // l'indice XP perd 3 % un jour sans activité
  const GELS_MAX = 2;            // un gel gagné tous les 7 jours de série, 2 au maximum

  // ── Données de départ
  function vide() {
    const t = jour();
    return {
      version: VERSION, prenom: (window.CONFIG && CONFIG.utilisateur && CONFIG.utilisateur.prenom) || 'Toi',
      xp: 0, indiceDepart: 100, debut: decaler(t, -1),
      journal: {},              // { '2026-11-28': { xp: 15, cartes: 3, gel: false } }  (cartes = activités du jour)
      record: 0, gels: 1,
      chapitres: {},            // { action: { vue: 2, reponses: { 1: true }, fait: false } }
      cartesLues: 0, sansFaute: false,
      fiches: [],
      defi: {},                 // { '2026-11-28': { type: 'mot', reponse: 'new', xp: 5 } }
      reglages: { objectif: 5, rappel: '19 h 00' }
    };
  }
  // Démonstration : reproduit l'état des maquettes (240 XP, 4 jours de série, chapitre 3 en cours…)
  function demo() {
    const d = vide(), t = jour();
    d.prenom = (window.CONFIG && CONFIG.utilisateur && CONFIG.utilisateur.prenom) || 'Maximilien';
    d.xp = 240; d.indiceDepart = 205; d.debut = decaler(t, -8);
    [7, 11, 0, 6, 7, 5, 6].forEach((xp, i) => { if (xp) d.journal[decaler(t, i - 7)] = { xp: xp, cartes: 2 }; });
    d.record = 12;
    d.chapitres = { finance: { vue: 6, fait: true, reponses: {} }, epargne: { vue: 7, fait: true, reponses: {} } };
    d.cartesLues = 13; d.sansFaute = true;
    d.fiches = ['Action', 'Actionnaire', 'Épargne', 'Intérêts composés', 'Inflation', "Taux d'intérêt"];
    return d;
  }

  let d;
  function charger() {
    const q = new URLSearchParams(location.search);
    if (q.has('reinitialiser')) {
      try { localStorage.removeItem(CLE); sessionStorage.clear(); } catch (e) {}
      const propre = location.pathname + location.hash;
      history.replaceState(null, '', propre);
      d = q.get('reinitialiser') === 'vide' ? vide() : demo();
    } else {
      try { d = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { d = null; }
      if (!d || d.version !== VERSION) d = (window.CONFIG && CONFIG.donneesDemo === false) ? vide() : demo();
    }
    appliquerGel();
    enregistrer(false);
  }
  function enregistrer(redessiner) {
    try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {}
    if (redessiner !== false && window.Appli && Appli.rafraichir) Appli.rafraichir();
  }

  // ── Série
  const actif = (k) => { const j = d.journal[k]; return !!(j && (j.xp > 0 || j.cartes > 0)); };
  const tenu = (k) => actif(k) || !!(d.journal[k] && d.journal[k].gel);
  // Un seul jour manqué juste avant hier→aujourd'hui : un gel le couvre automatiquement
  function appliquerGel() {
    const t = jour(), hier = decaler(t, -1), avant = decaler(t, -2);
    if (!tenu(t) && !tenu(hier) && tenu(avant) && d.gels > 0) {
      d.journal[hier] = Object.assign({ xp: 0, cartes: 0 }, d.journal[hier], { gel: true });
      d.gels--;
    }
  }
  function serie() {
    let k = jour();
    if (!tenu(k)) k = decaler(k, -1);
    let n = 0;
    while (tenu(k)) { if (actif(k) || d.journal[k].gel) n++; k = decaler(k, -1); }
    return n;
  }
  function palier(n) { let i = 0; PALIERS.forEach((p, k) => { if (n >= p.min) i = k; }); return i; }

  // Enregistre une activité du jour (XP et/ou carte lue)
  function activite(xp, cartes) {
    const t = jour();
    const avant = actif(t);
    const j = d.journal[t] || (d.journal[t] = { xp: 0, cartes: 0 });
    j.xp += xp || 0; j.cartes += cartes || 0;
    d.xp += xp || 0;
    if (!avant && actif(t)) {
      const n = serie();
      if (n > 0 && n % 7 === 0) d.gels = Math.min(GELS_MAX, d.gels + 1);
    }
    d.record = Math.max(d.record, serie());
  }

  // ── Indice XP : monte avec l'XP gagnée, baisse de 3 % un jour passé sans activité
  function indice(nbJours) {
    const t = jour(), jours = [];
    let v = d.indiceDepart;
    for (let k = decaler(d.debut, 1); ecart(k, t) >= 0; k = decaler(k, 1)) {
      const o = v, j = d.journal[k];
      if (j && j.xp > 0) v = o + j.xp;
      else if (k !== t && !(j && j.gel)) v = Math.round(o * (1 - BAISSE_INACTIF));
      jours.push({ jour: k, ouverture: o, cloture: v });
    }
    while (jours.length < nbJours) jours.unshift({ jour: decaler(jours.length ? jours[0].jour : t, -1), ouverture: d.indiceDepart, cloture: d.indiceDepart });
    return jours.slice(-nbJours);
  }

  // ── Niveaux
  function niveau() {
    let i = 0;
    NIVEAUX.forEach((l, k) => { if (d.xp >= l.xp) i = k; });
    const cur = NIVEAUX[i], next = NIVEAUX[i + 1] || null;
    const part = next ? (d.xp - cur.xp) / (next.xp - cur.xp) : 1;
    return { index: i, actuel: cur, suivant: next, part: Math.max(0, Math.min(1, part)) };
  }

  // ── Parcours (contenu dans apprendre/contenu.js)
  function etapes() {
    const niv = (window.CONTENU && CONTENU.niveaux[0]) || { etapes: [] };
    let courant = -1;
    const liste = niv.etapes.map((e, i) => {
      const p = d.chapitres[e.id] || {};
      const nb = e.cartes ? e.cartes.length : (e.nbCartes || 0);
      return Object.assign({}, e, { index: i, nb: nb, vue: Math.min(p.vue || 0, nb), fait: !!p.fait, disponible: !!(e.cartes && e.cartes.length) });
    });
    liste.forEach((e, i) => { if (courant < 0 && !e.fait) courant = i; });
    liste.forEach((e, i) => { e.etat = e.fait ? 'fait' : (i === courant && e.disponible ? 'enCours' : 'verrou'); });
    return { niveau: niv, liste: liste, courant: liste[courant] && liste[courant].disponible ? liste[courant] : null };
  }
  function progression(id) {
    return d.chapitres[id] || (d.chapitres[id] = { vue: 0, fait: false, reponses: {} });
  }

  // ── Médailles
  function medailles() {
    const s = serie(), et = etapes();
    const chap = et.liste.filter((e) => !e.test);
    const faits = chap.filter((e) => e.fait).length;
    const M = [
      { id: 'premier', nom: 'Premier pas', desc: '1re carte lue', gagnee: d.cartesLues >= 1, val: Math.min(d.cartesLues, 1), max: 1, unite: 'carte' },
      { id: 'serie3', nom: 'Série de 3', desc: "3 jours d'affilée", gagnee: d.record >= 3, val: Math.min(s, 3), max: 3, unite: 'jours' },
      { id: 'sansfaute', nom: 'Sans faute', desc: 'Quiz à 100 %', gagnee: !!d.sansFaute, val: d.sansFaute ? 1 : 0, max: 1, unite: 'quiz' },
      { id: 'fumant', nom: PALIERS[2].name, desc: '7 jours de série', gagnee: d.record >= 7, val: Math.min(s, 7), max: 7, unite: 'jours' },
      { id: 'diplome', nom: 'Diplômé niv. 1', desc: 'Niveau 1 terminé', gagnee: chap.length > 0 && faits >= chap.length, val: faits, max: chap.length || 5, unite: 'chapitres' },
      { id: 'lecteur', nom: 'Grand lecteur', desc: '50 cartes lues', gagnee: d.cartesLues >= 50, val: Math.min(d.cartesLues, 50), max: 50, unite: 'cartes' }
    ];
    return M;
  }

  // ── Défi du jour
  function defiDuJour() { return d.defi[jour()] || null; }
  function repondreDefi(type, reponse, xp, fiche) {
    const t = jour();
    if (d.defi[t]) return;
    d.defi[t] = { type: type, reponse: reponse, xp: xp };
    if (fiche && d.fiches.indexOf(fiche) < 0) d.fiches.push(fiche);
    activite(xp, 1);   // répondre au défi compte comme une activité du jour (série)
    enregistrer();
  }

  charger();

  window.Donnees = {
    NIVEAUX: NIVEAUX, PALIERS: PALIERS,
    jour: jour, decaler: decaler,
    brut: () => d,
    prenom: () => d.prenom,
    xp: () => d.xp,
    serie: serie,
    record: () => Math.max(d.record, serie()),
    gels: () => d.gels,
    palier: (n) => palier(n == null ? serie() : n),
    indice: indice,
    niveau: niveau,
    etapes: etapes,
    medailles: medailles,
    fiches: () => d.fiches.slice(),
    reglages: () => Object.assign({}, d.reglages),
    regler(cle, valeur) { d.reglages[cle] = valeur; enregistrer(); },
    gagnerXP(xp) { activite(xp, 0); enregistrer(); },
    // Lecture d'une carte d'un chapitre : compte la carte la première fois qu'elle est passée
    carteLue(id, index) {
      const p = progression(id);
      if (index >= p.vue) { p.vue = index + 1; d.cartesLues++; activite(0, 1); }
      enregistrer();
    },
    // Réponse à une question : l'XP n'est donnée qu'à la première réponse
    repondre(id, index, juste, xp) {
      const p = progression(id);
      if (Object.prototype.hasOwnProperty.call(p.reponses, index)) return false;
      p.reponses[index] = !!juste;
      activite(juste ? (xp || 0) : 0, 0);
      enregistrer();
      return true;
    },
    terminerChapitre(id, nbQuestions) {
      const p = progression(id);
      const justes = Object.keys(p.reponses).filter((k) => p.reponses[k]).length;
      if (!p.fait && nbQuestions > 0 && justes === nbQuestions) d.sansFaute = true;
      p.fait = true;
      enregistrer();
    },
    progression: (id) => Object.assign({ vue: 0, fait: false, reponses: {} }, d.chapitres[id]),
    defiDuJour: defiDuJour,
    repondreDefi: repondreDefi
  };
})();
