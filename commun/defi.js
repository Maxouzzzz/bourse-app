/* « Le défi du jour » (accueil uniquement) : mot du jour, révision ou actualité. */
const daily = document.getElementById('daily');
const defiSel = document.getElementById('defi');
const DJ_ORDER = ['mot', 'rev', 'actu'];
let djCount = 0, djTimers = [];
try { djCount = Number(localStorage.getItem('proto-dj') || 0) || 0; } catch (e) {}
const DJ_COL = {
  A: { mot: ['#8B7CF6', '#160F3A', '#160F3A', '#FFFFFF'], rev: ['#F6F4EF', '#0A0B0D', '#0A0B0D', '#F6F4EF'], actu: ['#4C8DFF', '#04173D', '#04173D', '#FFFFFF'] },
  C: null,
  B: { mot: ['#FFC93C', '#1B1340', '#1B1340', '#FFC93C'], rev: ['#FFFFFF', '#1B1340', '#5B3DF5', '#FFFFFF'], actu: ['#5B3DF5', '#FFFFFF', '#FFFFFF', '#5B3DF5'] }
};
const DJ_XMAS = {"bauble": "<div class=\"dj-bwrap\" aria-hidden=\"true\"><svg class=\"dj-bauble\" width=\"220\" height=\"250\" viewBox=\"0 0 220 250\">\n<defs><radialGradient id=\"djBall\" cx=\"0.35\" cy=\"0.3\" r=\"0.8\"><stop offset=\"0\" stop-color=\"#FF6E5A\"/><stop offset=\"0.55\" stop-color=\"#E0251B\"/><stop offset=\"1\" stop-color=\"#9E120B\"/></radialGradient></defs>\n<line x1=\"110\" y1=\"-60\" x2=\"110\" y2=\"34\" stroke=\"#C9CDD3\" stroke-width=\"2\"/>\n<circle cx=\"110\" cy=\"32\" r=\"6\" fill=\"none\" stroke=\"#E2B13C\" stroke-width=\"3\"/>\n<rect x=\"90\" y=\"36\" width=\"40\" height=\"24\" rx=\"5\" fill=\"#F5C451\"/><path d=\"M98 38 V58 M106 38 V58 M114 38 V58 M122 38 V58\" stroke=\"#D49A1F\" stroke-width=\"2\"/>\n<circle cx=\"110\" cy=\"150\" r=\"92\" fill=\"url(#djBall)\"/>\n<path d=\"M20 140 Q 65 116 110 140 T 200 140\" fill=\"none\" stroke=\"#F5C451\" stroke-width=\"9\" stroke-linecap=\"round\"/>\n<path d=\"M24 172 Q 67 150 110 172 T 196 172\" fill=\"none\" stroke=\"#F5C451\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-dasharray=\"1 12\"/>\n<path d=\"M40 112 Q 70 92 110 110 T 182 112\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-dasharray=\"1 14\" opacity=\"0.8\"/>\n<path d=\"M62 92 C 48 112, 46 140, 56 160 C 64 142, 70 118, 84 98 C 78 92, 70 90, 62 92 Z\" fill=\"#FFFFFF\" opacity=\"0.28\"/>\n</svg></div>", "garland": "<svg class=\"xmas-garland dj-garl\" width=\"390\" height=\"26\" viewBox=\"0 0 390 26\" aria-hidden=\"true\"><path d=\"M0 6 Q 13 13 26 7 T 52 7 T 78 7 T 104 7 T 130 7 T 156 7 T 182 7 T 208 7 T 234 7 T 260 7 T 286 7 T 312 7 T 338 7 T 364 7 T 390 7\" fill=\"none\" stroke=\"#3A3F47\" stroke-width=\"1.4\"/><g class=\"tw1\"><rect x=\"10.4\" y=\"7\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"12\" cy=\"14\" rx=\"3.4\" ry=\"4.6\" fill=\"#FF5A3C\"/></g><g class=\"tw2\"><rect x=\"36.4\" y=\"11\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"38\" cy=\"18\" rx=\"3.4\" ry=\"4.6\" fill=\"#F5C451\"/></g><g class=\"tw1\"><rect x=\"62.4\" y=\"7\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"64\" cy=\"14\" rx=\"3.4\" ry=\"4.6\" fill=\"#2BD67B\"/></g><g class=\"tw2\"><rect x=\"88.4\" y=\"11\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"90\" cy=\"18\" rx=\"3.4\" ry=\"4.6\" fill=\"#6FA8FF\"/></g><g class=\"tw1\"><rect x=\"114.4\" y=\"7\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"116\" cy=\"14\" rx=\"3.4\" ry=\"4.6\" fill=\"#FF5A3C\"/></g><g class=\"tw2\"><rect x=\"140.4\" y=\"11\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"142\" cy=\"18\" rx=\"3.4\" ry=\"4.6\" fill=\"#F5C451\"/></g><g class=\"tw1\"><rect x=\"166.4\" y=\"7\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"168\" cy=\"14\" rx=\"3.4\" ry=\"4.6\" fill=\"#2BD67B\"/></g><g class=\"tw2\"><rect x=\"192.4\" y=\"11\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"194\" cy=\"18\" rx=\"3.4\" ry=\"4.6\" fill=\"#6FA8FF\"/></g><g class=\"tw1\"><rect x=\"218.4\" y=\"7\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"220\" cy=\"14\" rx=\"3.4\" ry=\"4.6\" fill=\"#FF5A3C\"/></g><g class=\"tw2\"><rect x=\"244.4\" y=\"11\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"246\" cy=\"18\" rx=\"3.4\" ry=\"4.6\" fill=\"#F5C451\"/></g><g class=\"tw1\"><rect x=\"270.4\" y=\"7\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"272\" cy=\"14\" rx=\"3.4\" ry=\"4.6\" fill=\"#2BD67B\"/></g><g class=\"tw2\"><rect x=\"296.4\" y=\"11\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"298\" cy=\"18\" rx=\"3.4\" ry=\"4.6\" fill=\"#6FA8FF\"/></g><g class=\"tw1\"><rect x=\"322.4\" y=\"7\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"324\" cy=\"14\" rx=\"3.4\" ry=\"4.6\" fill=\"#FF5A3C\"/></g><g class=\"tw2\"><rect x=\"348.4\" y=\"11\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"350\" cy=\"18\" rx=\"3.4\" ry=\"4.6\" fill=\"#F5C451\"/></g><g class=\"tw1\"><rect x=\"374.4\" y=\"7\" width=\"3.2\" height=\"3\" rx=\"0.8\" fill=\"#5E636C\"/><ellipse cx=\"376\" cy=\"14\" rx=\"3.4\" ry=\"4.6\" fill=\"#2BD67B\"/></g></svg>", "ground": "<svg class=\"dj-ground\" width=\"390\" height=\"114\" viewBox=\"0 730 390 114\" aria-hidden=\"true\"><path d=\"M36 747.3 L13.9 781.3 L25.8 779.6 L8.8 800 L63.2 800 L46.2 779.6 L58.1 781.3 Z\" fill=\"#1E9E57\"/><path d=\"M36 747.3 L25.8 762.6 Q36 766.0 46.2 762.6 Z\" fill=\"#FFFFFF\"/><circle cx=\"36\" cy=\"743.9\" r=\"2.7\" fill=\"#F5C451\"/><rect x=\"32.6\" y=\"800\" width=\"6.8\" height=\"8.5\" fill=\"#7A4A26\"/><path d=\"M82 761.6 L65.9 786.4 L74.6 785.1 L62.2 800 L101.8 800 L89.4 785.1 L98.1 786.4 Z\" fill=\"#1E9E57\"/><path d=\"M82 761.6 L74.6 772.7 Q82 775.2 89.4 772.7 Z\" fill=\"#FFFFFF\"/><circle cx=\"82\" cy=\"759.1\" r=\"2.0\" fill=\"#F5C451\"/><rect x=\"79.5\" y=\"800\" width=\"5.0\" height=\"6.2\" fill=\"#7A4A26\"/><g><rect x=\"298\" y=\"776\" width=\"44\" height=\"32\" rx=\"5\" fill=\"#E0251B\"/><rect x=\"316\" y=\"776\" width=\"8\" height=\"32\" fill=\"#F5C451\"/><rect x=\"294\" y=\"770\" width=\"52\" height=\"10\" rx=\"3\" fill=\"#FF4A3A\"/><path d=\"M320 770 C 309 758, 301 768, 313 772 M320 770 C 331 758, 339 768, 327 772\" fill=\"none\" stroke=\"#F5C451\" stroke-width=\"3\" stroke-linecap=\"round\"/></g><g><rect x=\"350\" y=\"788\" width=\"30\" height=\"20\" rx=\"4\" fill=\"#2BD67B\"/><rect x=\"362\" y=\"788\" width=\"6\" height=\"20\" fill=\"#FFFFFF\"/><rect x=\"347\" y=\"784\" width=\"36\" height=\"7\" rx=\"2\" fill=\"#4BE59A\"/></g><circle cx=\"130\" cy=\"800\" r=\"6\" fill=\"#F5C451\"/><circle cx=\"250\" cy=\"802\" r=\"5\" fill=\"#4C8DFF\"/><path d=\"M0 808 Q 50 794 100 806 T 200 804 T 300 808 T 390 802 V844 H0 Z\" fill=\"#F6F4EF\"/><path d=\"M0 826 Q 70 816 140 826 T 280 824 T 390 822\" fill=\"none\" stroke=\"#DCE6EF\" stroke-width=\"3\"/></svg>", "holly": "<svg class=\"dj-holly\" width=\"64\" height=\"48\" viewBox=\"3 2 16 12\" aria-hidden=\"true\"><path d=\"M4.5 9.5 C 6 5.5, 10 5, 12 7.5 C 9.5 8, 8 10, 7.5 12 C 6.5 11, 5 10.5, 4.5 9.5 Z\" fill=\"#1E9E57\"/><path d=\"M17 4.5 C 13.5 3.5, 11 6, 11.2 8.6 C 13 7.6, 15 8, 16.3 9.2 C 16.3 7.8, 16.6 5.8, 17 4.5 Z\" fill=\"#2BD67B\"/><circle cx=\"10.6\" cy=\"9.3\" r=\"1.9\" fill=\"#E0251B\"/><circle cx=\"12.9\" cy=\"10.4\" r=\"1.7\" fill=\"#FF4A3A\"/><circle cx=\"9.8\" cy=\"11.6\" r=\"1.5\" fill=\"#C81E14\"/></svg>"};
DJ_COL.C = { mot: ['#0E3B26', '#F2F3F5', '#F5C451', '#2A1A00'], rev: ['#F6F4EF', '#0A0B0D', '#0A0B0D', '#F6F4EF'], actu: ['#B8170F', '#FFFFFF', '#FFFFFF', '#B8170F'] };
function djSnow() {
  let h = '<div class="xmas-snow" aria-hidden="true">', seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const L = [[34, 2, 3.2, .3, .55, 15, 22, 10, 0], [22, 3.5, 5.5, .6, .85, 9, 14, 22, 0], [8, 8, 12, .45, .7, 5.5, 8, 38, 2.2]];
  for (const [n, s0, s1, o0, o1, d0, d1, amp, blur] of L) {
    for (let k = 0; k < n; k++) {
      const fall = d0 + rnd() * (d1 - d0), sway = 2.6 + rnd() * 2.6, sz = (s0 + rnd() * (s1 - s0)).toFixed(1);
      h += '<i style="left:' + Math.round(rnd() * 402 - 10) + 'px;animation-duration:' + fall.toFixed(1) + 's;animation-delay:-' + (rnd() * fall).toFixed(1) + 's">' +
        '<b style="width:' + sz + 'px;height:' + sz + 'px;opacity:' + (o0 + rnd() * (o1 - o0)).toFixed(2) + ';--amp:' + Math.round(amp * (.6 + rnd() * .4)) + 'px;animation-duration:' + sway.toFixed(1) + 's;animation-delay:-' + (rnd() * sway).toFixed(1) + 's' + (blur ? ';filter:blur(' + blur + 'px)' : '') + '"></b></i>';
    }
  }
  return h + '</div>';
}
const LOGO_SVG = '<svg width="34" height="34" viewBox="0 0 120 120" aria-hidden="true"><path d="M21 40 C27 34, 32 31, 38 31 C48 31, 54 39, 58 50 C62 62, 68 74, 78 80 C84 83, 91 84, 98 88 M96 77 L98 88 L87 90" fill="none" stroke="#FF5A3C" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 87 C30 83, 38 73, 46 63 L52 56 L64 67 L98 31 M86 31 H99 V44" fill="none" stroke="#2BD67B" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DD_ACC = { A: '#2BD67B', B: '#5B3DF5', C: '#2BD67B' };
const DD_RED = { A: '#FF5A3C', B: '#E5482B', C: '#FF3B2F' };
const ddStyle = 'grand';
function djXmasLeft() {
  const n = new Date(), x = new Date(n.getFullYear(), 11, 25);
  if (n > x && n.getDate() !== 25) x.setFullYear(n.getFullYear() + 1);
  const days = Math.ceil((new Date(x.getFullYear(), x.getMonth(), x.getDate()) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  return days === 0 ? 'Joyeux Noël !' : 'Noël dans ' + days + ' jour' + (days > 1 ? 's' : '');
}
function djDateHTML() {
  const d = new Date(), acc = DD_ACC[version] || '#2BD67B', X = version === 'C';
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const wd = d.toLocaleDateString('fr-FR', { weekday: 'long' });
  const mo = d.toLocaleDateString('fr-FR', { month: 'long' });
  const dd = String(d.getDate()).padStart(2, '0'), mm = String(d.getMonth() + 1).padStart(2, '0');
  const full = cap(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
  const sr = '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + full + '</span>';
  let cls = ddStyle, h;
  if (ddStyle === 'ligne') {
    const short = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
    h = '<span class="bar" style="background:' + acc + '"></span><span style="display:flex;flex-direction:column;gap:4px"><span aria-hidden="true">' + short + '</span>' + (X ? '<span class="sub muted">' + djXmasLeft() + '</span>' : '') + '</span>';
  } else if (ddStyle === 'seance') {
    h = '<span class="dot" style="background:' + acc + ';--dc:' + acc + '80"></span><span style="display:flex;flex-direction:column;gap:4px"><span aria-hidden="true">Séance du <span style="font-weight:800">' + dd + '/' + mm + '</span></span>' + (X ? '<span class="muted" style="font-size:20px;font-weight:600">' + djXmasLeft() + '</span>' : '') + '</span>';
  } else if (ddStyle === 'grand') {
    h = '<span class="n" aria-hidden="true" style="--dc:' + (DD_RED[version] || '#FF5A3C') + '">' + d.getDate() + '</span><span class="t" aria-hidden="true"><span>' + cap(mo) + '</span><span class="muted">' + (X ? djXmasLeft() : cap(wd)) + '</span></span>';
  } else {
    cls = 'chiffres';
    h = '<span class="n" aria-hidden="true" style="color:' + acc + '">' + dd + '.' + mm + '</span><span class="t" aria-hidden="true"><span>' + cap(wd) + '</span><span class="muted">' + (X ? djXmasLeft() : d.getFullYear()) + '</span></span>';
  }
  return ['dd-' + cls, h + sr];
}
function djClear() { djTimers.forEach(clearTimeout); djTimers = []; }
function djClose() {
  const el = daily.firstElementChild;
  if (!el) return;
  djClear();
  el.classList.add('out');
  djTimers.push(setTimeout(() => daily.replaceChildren(), 360));
}
function djContinue(xp) {
  return '<button type="button" class="dj-btn dj-fb" data-dj="close" style="background:var(--t2);color:' + (version !== 'B' ? '#04200F' : '#FFFFFF') + '">Continuer vers l’appli' + (xp ? ' · +' + xp + ' XP' : '') + '</button>';
}
function djFront(type, state) {
  const [bg, ink, chip, chipInk] = DJ_COL[version][type];
  const ref = { mot: '1.3', rev: '1.3', actu: '' }[type];
  const X = version === 'C';
  const tag = (t) => '<span class="dj-tag" style="background:' + chip + ';color:' + chipInk + '">' + t + '</span>';
  const rule = '<span class="dj-rule" style="background:' + (type === 'rev' ? (version !== 'B' ? '#2BD67B' : '#5B3DF5') : ink) + '"></span>';
  let body = '';
  if (type === 'mot') {
    body = '<div class="dj-head">' + tag('MOT DU JOUR') + '</div>' +
      '<h2 class="dj-h" style="font-size:46px">Dividende</h2>' + rule +
      '<p class="dj-p">Part des bénéfices qu’une entreprise reverse à ses actionnaires, en général une à quatre fois par an.</p>' +
      '<div class="dj-box" style="background:rgba(0,0,0,.1)"><b>Exemple</b> : ' + (X ? 'l’atelier du Père Noël partage ses bénéfices entre ses 100 lutins actionnaires : chacun reçoit 2 cadeaux. C’est leur dividende !' : '2 € par action × 50 actions = 100 € versés sur ton compte.') + '</div>' +
      (state ? '<div class="dj-box dj-fb" style="background:' + ink + ';color:' + bg + '"><b>' + (state === 'known' ? 'Bien joué, tu maîtrises !' : 'Nouveau mot appris !') + '</b> Il est rangé dans tes fiches. +5 XP</div>' : '') +
      '<span class="dj-foot">Vu dans le chapitre 1.3 · Qu’est-ce qu’une action ?</span>';
  } else if (type === 'rev') {
    const opts = X ? [['a', '23 sucres d’orge'], ['b', '60 sucres d’orge'], ['c', '6 sucres d’orge']] : [['a', '23 €'], ['b', '60 €'], ['c', '6,67 €']];
    body = '<div class="dj-head">' + tag('RÉVISION') + '</div>' +
      '<h2 class="dj-h" style="font-size:22px;line-height:1.18">' + (X ? 'L’atelier du Père Noël verse 3 sucres d’orge par action. Tu as 20 actions. Combien en reçois-tu ?' : 'Une entreprise verse un dividende de 3 € par action. Tu as 20 actions. Combien touches-tu ?') + '</h2>' + rule +
      '<div style="display:flex;flex-direction:column;gap:8px">' + opts.map(([id, l]) => {
        let st = 'background:rgba(0,0,0,.06);color:' + ink;
        if (state && id === 'b') st = 'background:#E3F5EA;border-color:#1F9D63;color:#0A0B0D';
        else if (state === id) st = 'background:#FDE8E4;border-color:#E5482B;color:#0A0B0D';
        return '<button type="button" class="dj-opt" data-dj="rev" data-v="' + id + '" style="' + st + '"' + (state ? ' disabled' : '') + '>' + l + (state && id === 'b' ? '<span style="font-size:13px">Bonne réponse</span>' : '') + '</button>';
      }).join('') + '</div>' +
      (state ? '<div class="dj-box dj-fb" style="background:' + (state === 'b' ? '#E3F5EA;color:#1D4A35' : '#FDE8E4;color:#6B2717') + '"><b>' + (state === 'b' ? 'Exact ! +10 XP' : 'Pas tout à fait.') + '</b> ' + (X ? 'Le dividende est versé pour chaque action : 3 × 20 = 60&nbsp;sucres d’orge.' : 'Le dividende est versé pour chaque action : 3&nbsp;€ × 20&nbsp;actions = 60&nbsp;€.') + '</div>' : '') +
      (state ? '' : '<span class="dj-foot">D’après la carte « Deux façons de gagner ».</span>');
  } else {
    body = '<div class="dj-head">' + tag('ACTUALITÉ') + '</div>' +
      '<h2 class="dj-h" style="font-size:25px;line-height:1.15">' + (X ? 'Juste avant Noël, la banque centrale baisse ses taux. Les actions ont plutôt tendance à…' : 'La banque centrale baisse ses taux. Les actions ont plutôt tendance à…') + '</h2>' + rule +
      (state ? '<div class="dj-fb" style="background:#FFFFFF;color:#0A0B0D;border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;box-shadow:0 6px 18px rgba(0,0,0,.18)">' +
          '<span style="font-size:17px;font-weight:900;color:' + (state === 'up' ? '#14804A' : '#C2361F') + '">' + (state === 'up' ? 'En général, oui ! +10 XP' : 'Plutôt l’inverse.') + '</span>' +
          '<span style="font-size:15px;line-height:1.45"><b>Pourquoi ?</b> ' + (X ? 'Emprunter coûte moins cher aux entreprises (même à l’atelier du Père Noël), et l’épargne rapporte moins' : 'Emprunter coûte moins cher aux entreprises, et l’épargne rapporte moins') + ' : les investisseurs se tournent vers les actions.</span>' +
          '<span style="font-size:13px;line-height:1.4;color:#5E636C">Ce n’est pas automatique : tout dépend de ce que le marché attendait déjà.</span></div>'
        : '<p class="dj-p">Une banque centrale, comme la BCE, fixe le « prix » de l’argent. ' + (X ? 'Elle vient de faire un petit cadeau aux emprunteurs : une baisse de ses taux directeurs.' : 'Elle vient d’annoncer une baisse de ses taux directeurs.') + '</p>') +
      '<span class="dj-foot">Exemple de contenu : sera relié à un vrai fil d’actualité.</span>';
  }
  return '<div class="dj-face dj-front" style="background:' + bg + ';color:' + ink + '">' + body + '</div>';
}
function djActions(type, state) {
  if (type === 'mot') return state ? djContinue(5) :
    '<button type="button" class="dj-btn" data-dj="mot" data-v="known" style="background:var(--neutral);color:var(--neutralInk)">Je connaissais</button>' +
    '<button type="button" class="dj-btn" data-dj="mot" data-v="new" style="background:var(--t2);color:' + (version !== 'B' ? '#04200F' : '#FFFFFF') + '">Je découvre</button>';
  if (type === 'rev') return state ? djContinue(state === 'b' ? 10 : 0) : '';
  return state ? djContinue(state === 'up' ? 10 : 0) :
    '<button type="button" class="dj-btn" data-dj="actu" data-v="down" style="background:var(--bad);color:var(--badInk)"><svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true"><path d="M1 3 L7 9 L11 6 L18 14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 15 H19 V10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Baisser</button>' +
    '<button type="button" class="dj-btn" data-dj="actu" data-v="up" style="background:var(--good);color:var(--goodInk)"><svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true"><path d="M1 15 L7 9 L11 12 L18 4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 3 H19 V8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Monter</button>';
}
function djRender(el, type, state) {
  el.querySelector('.dj-front').outerHTML = djFront(type, state);
  el.querySelector('.dj-actions').innerHTML = djActions(type, state);
}
function showDaily(force) {
  djClear();
  let type = defiSel.value;
  if (type === 'none' && !force) { daily.replaceChildren(); return; }
  if (type === 'auto' || type === 'none') { type = DJ_ORDER[djCount % 3]; djCount++; try { localStorage.setItem('proto-dj', String(djCount)); } catch (e) {} }
  const [ddCls, ddHTML] = djDateHTML();
  const conf = [['#FF5A3C', 40, 70, 25], ['#F5A524', 270, 60, -20], ['#2BD67B', 300, 300, 35], ['#FFFFFF', 50, 330, -30], ['#8B7CF6', 250, 380, 15], ['#FFC93C', 90, 180, 50]]
    .map(([c, x, y, r]) => version === 'C' ? [({ '#FF5A3C': '#E0251B', '#8B7CF6': '#FFFFFF', '#FFC93C': '#FFFFFF' })[c] || c, x, y, r] : [c, x, y, r])
    .map(([c, x, y, r]) => '<span class="dj-conf" style="left:' + x + 'px;top:' + y + 'px;background:' + c + ';transform:rotate(' + r + 'deg)"></span>').join('');
  const notes = { mot: 'Un nouveau mot chaque jour pour enrichir ton vocabulaire.', rev: 'Une notion de tes cartes pour vérifier que tu as retenu.', actu: 'Une actu expliquée simplement, en lien avec tes cours.' };
  daily.innerHTML = '<div class="dj dj-' + version + '" role="dialog" aria-label="Défi du jour">' +
    (version === 'C' ? djSnow() : '') + '<div class="dj-rays" aria-hidden="true"></div>' + (version === 'C' ? DJ_XMAS.bauble + DJ_XMAS.garland + DJ_XMAS.ground + DJ_XMAS.holly : '<div class="dj-sun" aria-hidden="true"></div>') +
    '<button type="button" class="dj-later" data-dj="close">Plus tard</button>' +
    '<div class="dj-title"><div class="dj-title-in"><b>Le défi</b><b>du jour</b><span class="dj-date ' + ddCls + '">' + ddHTML + '</span></div></div>' +
    '<div class="dj-back b2" aria-hidden="true"></div><div class="dj-back b1" aria-hidden="true"></div>' +
    '<div class="dj-card"><div class="dj-flip"><div class="dj-face dj-mys" aria-hidden="true"><span class="c1"></span><span class="c2"></span>' + conf + '<span class="q">?</span><span class="lbl" style="display:flex;align-items:center;gap:8px">' + LOGO_SVG + 'Défi du jour</span></div>' + djFront(type, null) + '</div></div>' +
    '<div class="dj-actions">' + djActions(type, null) + '</div></div>';
  const el = daily.firstElementChild;
  el.dataset.type = type;
  const t = el.querySelector('.dj-title');
  t.style.setProperty('--x0', Math.max(12, (390 - t.offsetWidth) / 2) + 'px');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  djTimers.push(setTimeout(() => el.classList.add('settle'), reduce ? 0 : 1550));
  djTimers.push(setTimeout(() => el.classList.add('reveal'), reduce ? 0 : 2450));
}
daily.addEventListener('click', e => {
  const b = e.target.closest('[data-dj]');
  if (!b) return;
  const el = daily.firstElementChild;
  const kind = b.getAttribute('data-dj');
  if (kind === 'close') { djClose(); return; }
  djRender(el, el.dataset.type, b.getAttribute('data-v'));
});
defiSel.addEventListener('change', () => { if (daily.firstElementChild) showDaily(); else { daily.replaceChildren(); showDaily(); } });
