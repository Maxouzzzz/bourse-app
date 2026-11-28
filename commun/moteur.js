/* ==========================================================================
   commun/moteur.js — moteur de rendu des écrans et mise à l'échelle
   ⚠️ Fichier commun : prévenir les autres avant de le modifier (voir README).

   Chaque page contient :
     <template id="ecran"> … le HTML de l'écran (390 × 844 px) … </template>
     <script> class Ecran extends Appli.Ecran { valeurs() { return {…}; } }
              Appli.monter(Ecran); </script>

   Dans le modèle :
     {{ nom }}                → valeur renvoyée par valeurs() (chemin à points : {{ carte.titre }})
     <sc-if value="{{ x }}">  → affiché seulement si x est vrai
     <sc-for list="{{ liste }}" as="el"> → répété pour chaque élément ({{ el.nom }}, {{ $index }})
     onClick="{{ action }}"   → action = fonction renvoyée par valeurs()
   Pour redessiner l'écran : this.setState({ … }).
   Pas de calcul dans {{ }} : calculez dans valeurs() et renvoyez le résultat.
   ========================================================================== */
(function () {
  'use strict';
  const RACINE = new URL('..', document.currentScript.src).href;
  const PLEIN = /^\s*\{\{([^}]+)\}\}\s*$/;
  const apresRendu = [];

  class Ecran {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(p) {
      const n = typeof p === 'function' ? p(this.state, this.props) : p;
      this.state = Object.assign({}, this.state, n);
      rendre();
    }
    forceUpdate() { rendre(); }
    valeurs() { return {}; }
    // compatibilité avec les maquettes d'origine
    renderVals() { return this.valeurs(); }
  }

  function chercher(chemin, portees) {
    chemin = chemin.trim();
    if (chemin === 'true') return true;
    if (chemin === 'false') return false;
    if (chemin === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(chemin)) return Number(chemin);
    const parts = chemin.split('.');
    for (const p of portees) {
      if (p && Object.prototype.hasOwnProperty.call(p, parts[0])) {
        let v = p[parts[0]];
        for (let i = 1; i < parts.length; i++) v = v == null ? undefined : v[parts[i]];
        return v;
      }
    }
    return undefined;
  }
  function remplir(txt, portees) {
    return txt.replace(/\{\{([^}]+)\}\}/g, (m, c) => { const v = chercher(c, portees); return v == null ? '' : String(v); });
  }
  function construire(noeud, portees, sortie) {
    if (noeud.nodeType === 3) { sortie.appendChild(document.createTextNode(remplir(noeud.nodeValue, portees))); return; }
    if (noeud.nodeType !== 1) return;
    const tag = noeud.localName;
    if (tag === 'sc-if') {
      const brut = noeud.getAttribute('value') || '';
      const m = brut.match(PLEIN);
      if (m ? chercher(m[1], portees) : brut) for (const c of noeud.childNodes) construire(c, portees, sortie);
      return;
    }
    if (tag === 'sc-for') {
      const m = (noeud.getAttribute('list') || '').match(PLEIN);
      const liste = (m ? chercher(m[1], portees) : []) || [];
      const nom = noeud.getAttribute('as') || 'item';
      liste.forEach((el, i) => { const p = [{ [nom]: el, $index: i }].concat(portees); for (const c of noeud.childNodes) construire(c, p, sortie); });
      return;
    }
    const el = noeud.namespaceURI && noeud.namespaceURI !== 'http://www.w3.org/1999/xhtml'
      ? document.createElementNS(noeud.namespaceURI, tag) : document.createElement(tag);
    for (const a of noeud.attributes) {
      if (a.name.indexOf('hint-') === 0) continue;
      const m = a.value.match(PLEIN);
      if (a.name.indexOf('on') === 0 && m) {
        const fn = chercher(m[1], portees);
        if (typeof fn === 'function') el.addEventListener(a.name.slice(2).toLowerCase(), fn);
        continue;
      }
      const v = m ? chercher(m[1], portees) : remplir(a.value, portees);
      if (v === false || v == null) continue;
      try { el.setAttribute(a.name, String(v)); } catch (e) { /* attribut invalide ignoré */ }
    }
    for (const c of noeud.childNodes) construire(c, portees, el);
    sortie.appendChild(el);
  }

  let instance = null, modele = null, ecran = null, scene = null, cadre = null;
  function rendre() {
    if (!instance) return;
    let vals = {};
    try { vals = instance.renderVals() || {}; } catch (e) { console.error(e); }
    const frag = document.createDocumentFragment();
    for (const c of modele.content.childNodes) construire(c, [vals], frag);
    ecran.replaceChildren(frag);
    apresRendu.forEach(fn => { try { fn(ecran); } catch (e) { console.error(e); } });
  }
  function ajuster() {
    const s = innerWidth <= 500 ? innerWidth / 390 : Math.min(1, (innerHeight - 32) / 844);
    cadre.style.width = (390 * s) + 'px';
    cadre.style.height = (844 * s) + 'px';
    scene.style.transform = 'scale(' + s + ')';
  }

  function monter(Classe, options) {
    options = options || {};
    modele = document.querySelector(options.modele || '#ecran');
    cadre = document.createElement('div'); cadre.className = 'cadre';
    scene = document.createElement('div'); scene.className = 'scene';
    ecran = document.createElement('div'); ecran.className = 'ecran';
    const defi = document.createElement('div'); defi.className = 'couche-defi';
    const intro = document.createElement('div'); intro.className = 'couche-intro';
    scene.append(ecran, defi, intro); cadre.append(scene);
    document.body.prepend(cadre);
    instance = new Classe(Object.assign({}, options.props || {}));
    rendre();
    ajuster();
    new ResizeObserver(ajuster).observe(document.body);
    return instance;
  }

  window.Appli = {
    Ecran,
    monter,
    rafraichir: () => rendre(),
    racine: RACINE,
    lien: (chemin) => new URL(chemin, RACINE).href,
    surRendu: (fn) => { apresRendu.push(fn); if (ecran) fn(ecran); },
    couche: (nom) => scene && scene.querySelector('.couche-' + nom),
    estNoel() {
      const s = (window.CONFIG && CONFIG.saison) || 'auto';
      if (s === 'noel') return true;
      if (s === 'normal') return false;
      const d = new Date(), m = d.getMonth(), j = d.getDate();
      return m === 11 || (m === 10 && j >= 15) || (m === 0 && j <= 6);
    }
  };
  // Les maquettes d'origine utilisent le nom DCLogic : on le garde comme alias.
  window.DCLogic = Ecran;
})();
