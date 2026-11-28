/* Moteur des écrans : lit les modèles <template id="tpl-…">, remplace les {{ … }},
   gère <sc-if>, <sc-for>, onClick, la version choisie et la mise à l'échelle.
   Chaque page déclare ses écrans avec CLS["V1Nom"] = classe, puis appelle demarrer(). */
const CLS = {};
let render = () => {};
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(p) { const n = typeof p === 'function' ? p(this.state, this.props) : p; this.state = Object.assign({}, this.state, n); render(); }
  forceUpdate() { render(); }
}
const WHOLE = /^\s*\{\{([^}]+)\}\}\s*$/;
const stage = document.getElementById('stage');
const frame = document.getElementById('frame');
const select = document.getElementById('screen');
const segBtns = [];

let version = versionDuTheme(), current = null, inst = null;

function lookup(path, scopes) {
  path = path.trim();
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (path === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
  if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
  const parts = path.split('.');
  for (const s of scopes) {
    if (s && Object.prototype.hasOwnProperty.call(s, parts[0])) {
      let v = s[parts[0]];
      for (let i = 1; i < parts.length; i++) v = v == null ? undefined : v[parts[i]];
      return v;
    }
  }
  return undefined;
}
function interp(str, scopes) {
  return str.replace(/\{\{([^}]+)\}\}/g, (m, p) => { const v = lookup(p, scopes); return v == null ? '' : String(v); });
}
function build(node, scopes, out) {
  if (node.nodeType === 3) { out.appendChild(document.createTextNode(interp(node.nodeValue, scopes))); return; }
  if (node.nodeType !== 1) return;
  const tag = node.localName;
  if (tag === 'sc-if') {
    const raw = node.getAttribute('value') || '';
    const m = raw.match(WHOLE);
    if (m ? lookup(m[1], scopes) : raw) for (const c of node.childNodes) build(c, scopes, out);
    return;
  }
  if (tag === 'sc-for') {
    const m = (node.getAttribute('list') || '').match(WHOLE);
    const list = (m ? lookup(m[1], scopes) : []) || [];
    const as = node.getAttribute('as') || 'item';
    list.forEach((it, i) => { const sc = [{ [as]: it, $index: i }].concat(scopes); for (const c of node.childNodes) build(c, sc, out); });
    return;
  }
  const el = node.namespaceURI && node.namespaceURI !== 'http://www.w3.org/1999/xhtml'
    ? document.createElementNS(node.namespaceURI, tag) : document.createElement(tag);
  for (const a of node.attributes) {
    const name = a.name;
    if (name.indexOf('hint-') === 0) continue;
    const m = a.value.match(WHOLE);
    if (name.indexOf('on') === 0 && m) {
      const fn = lookup(m[1], scopes);
      if (typeof fn === 'function') el.addEventListener(name.slice(2).toLowerCase(), fn);
      continue;
    }
    const v = m ? lookup(m[1], scopes) : interp(a.value, scopes);
    if (v === false || v == null) continue;
    if (tag === 'a' && name === 'href') {
      const target = String(v);
      if (/\.dc\.html$/.test(target)) el.setAttribute('data-go', target.replace(/^.*\//, '').replace('.dc.html', ''));
      el.setAttribute('role', 'link');
      el.setAttribute('tabindex', '0');
      continue;
    }
    try { el.setAttribute(name, String(v)); } catch (e) {}
  }
  for (const c of node.childNodes) build(c, scopes, el);
  out.appendChild(el);
}
render = () => {
  if (!inst) return;
  let vals = {};
  try { vals = inst.renderVals() || {}; } catch (e) { console.error(e); }
  const tpl = document.getElementById('tpl-' + current);
  const frag = document.createDocumentFragment();
  for (const c of tpl.content.childNodes) build(c, [vals], frag);
  stage.replaceChildren(frag);
};

/* Affiche un écran de cette page, ou ouvre la page qui le contient. */
function go(name) {
  name = nomComplet(name);
  if (!CLS[name]) { allerPage(nomBase(name)); return; }
  current = name;
  inst = new CLS[name](Object.assign({}, PROPS[name] || {}));
  render();
  if (version !== 'D' || !EST_ACCUEIL) select.value = name;
  window.scrollTo(0, 0);
}

function menuEcrans(v) {
  select.innerHTML = SCREENS[v === 'D' ? 'A' : v].map(([n, label]) => '<option value="' + n + '">' + label + '</option>').join('');
}

function setVersion(v, auDemarrage) {
  version = v;
  if (!EST_ACCUEIL) {
    if (v === 'D') { allerPage('Accueil'); return; }
    menuEcrans(v);
    go(ECRAN_PAGE);
    return;
  }
  introSel.value = introChoice[v];
  defiSel.disabled = v === 'D';
  if (v === 'D') {
    go('V1Accueil');
    select.innerHTML = OB_STEPS.map((n, k) => '<option value="' + n + '">' + OB_LABELS[k] + '</option>').join('');
    select.value = 'welcome';
    playSplash();
    return;
  }
  onboard.replaceChildren(); OB = null; clearTimeout(obTimer);
  menuEcrans(v);
  go('Accueil');
  if (!auDemarrage || !introDejaVue()) playSplash();
}

function ouvrirLien(a) {
  const cible = a.getAttribute('data-go');
  if (cible === 'Defi') {
    if (typeof showDaily !== 'function') { allerPage('Accueil'); return; }
    djClear(); daily.replaceChildren(); showDaily(true); return;
  }
  go(cible);
}
stage.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault();
  ouvrirLien(a);
});
stage.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault();
  ouvrirLien(a);
});
const themeSel = document.getElementById('theme');
themeSel.addEventListener('change', () => {
  try { localStorage.setItem('bourse-theme', themeSel.value); } catch (e) {}
  if (version !== 'D') setVersion(versionDuTheme());
});
document.getElementById('revoir-connexion').addEventListener('click', () => {
  try { localStorage.removeItem('bourse-connexion-faite'); } catch (e) {}
  if (EST_ACCUEIL) setVersion('D'); else allerPage('Accueil');
});
select.addEventListener('change', () => {
  if (version !== 'D' || !EST_ACCUEIL) { go(select.value); return; }
  clearTimeout(splashTimer); splash.replaceChildren(); djTimers.forEach(clearTimeout);
  const want = select.value;
  if (!OB) obStart();
  obGoto(want); if (want === 'plan') OB.ready = false; obRender();
});

function fit() {
  const bar = document.querySelector('.bar').offsetHeight;
  const s = innerWidth <= 500 ? innerWidth / 390 : Math.min(1, (innerHeight - bar - 40) / 844, (innerWidth - 24) / 390);
  frame.style.width = (390 * s) + 'px';
  frame.style.height = (844 * s) + 'px';
  ['stage', 'splash', 'daily', 'onboard'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.transform = 'scale(' + s + ')';
  });
}

/* À appeler en dernier dans chaque page, une fois ses écrans déclarés. */
function demarrer() {
  themeSel.value = themeChoisi();
  setVersion(EST_ACCUEIL && !connexionFaite() ? 'D' : versionDuTheme(), true);
  fit();
  new ResizeObserver(fit).observe(document.body);
}
