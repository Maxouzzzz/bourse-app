/* Première connexion (version D, accueil uniquement) : proposée à l'ouverture tant qu'elle n'est pas terminée.
   À la fin, on la note comme faite et on ouvre la première carte (apprendre/carte.html). */
/* ——— Première connexion (onboarding) ——— */
const onboard = document.getElementById('onboard');
const OB_STEPS = ['welcome', 'account', 'email', 'name', 'level', 'goals', 'pace', 'reminder', 'plan'];
const OB_LABELS = ['Accueil', 'Compte', 'E-mail', 'Prénom', 'Niveau', 'Objectifs', 'Rythme', 'Rappel', 'Plan'];
const OB_PROG = { account: 1, email: 1, name: 2, level: 3, goals: 4, pace: 5, reminder: 6 };
const obGoto = (name) => { OB.step = OB_STEPS.indexOf(name); };
let OB = null, obLast = -1, obTimer = null;
const obEsc = (t) => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const OB_ICON = {
  back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#04200F" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};
const ic = (bg, fg, d) => '<span class="ic" style="background:' + bg + ';color:' + fg + '"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg></span>';
const OB_LEVELS = [
  ['zero', 'Je pars de zéro', 'Action, bourse, épargne : tout est encore flou.', ic('#2A2113', '#F5A524', '<path d="M12 3v3M5.6 5.6l2.1 2.1M3 12h3M18.4 5.6l-2.1 2.1M21 12h-3"/><path d="M8 16a4 4 0 1 1 8 0v2H8z"/>')],
  ['bases', 'J’ai quelques bases', 'Je sais ce qu’est une action, sans plus.', ic('#0F2A1B', '#2BD67B', '<path d="M4 19h16"/><path d="M6 15l4-4 3 3 5-6"/>')],
  ['invest', 'J’investis déjà', 'J’ai un PEA ou un compte-titres.', ic('#111C30', '#4C8DFF', '<rect x="4" y="10" width="3" height="9" rx="1"/><rect x="10.5" y="6" width="3" height="13" rx="1"/><rect x="17" y="3" width="3" height="16" rx="1"/>')],
  ['pro', 'Je vise un métier de la finance', 'Stage, alternance, entretiens à préparer.', ic('#1E1A3A', '#A99BFF', '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>')]
];
const OB_GOALS = [
  ['bourse', 'Comprendre la bourse', 'Actions, indices, ce qui fait bouger les prix', '#2BD67B', '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'],
  ['epargne', 'Faire fructifier mon épargne', 'PEA, ETF, assurance-vie', '#F5A524', '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5c0-1.4 5-1.4 5 0s-5 1.6-5 3 5 1.4 5 0"/>'],
  ['courbes', 'Savoir lire une courbe', 'Bougies, tendances, volumes', '#FF5A3C', '<path d="M7 4v16M17 4v16"/><rect x="5" y="8" width="4" height="7" rx="1"/><rect x="15" y="6" width="4" height="9" rx="1"/>'],
  ['entreprise', 'Comprendre les entreprises', 'Bilan, résultats, valorisation', '#4C8DFF', '<rect x="4" y="9" width="7" height="11" rx="1"/><rect x="13" y="4" width="7" height="16" rx="1"/>'],
  ['entretiens', 'Réussir mes entretiens', 'Questions techniques et métiers', '#A99BFF', '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'],
  ['actu', 'Suivre l’actualité', 'Comprendre les nouvelles éco', '#F2F3F5', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 13h10M7 16h7"/>']
];
const OB_PACE = [[3, 'Tranquille', '≈ 5 cartes par jour'], [5, 'Régulier', '≈ 8 cartes par jour'], [10, 'Motivé', '≈ 15 cartes par jour'], [15, 'Intensif', '≈ 22 cartes par jour']];
const OB_TIMES = ['8 h 00', '12 h 30', '19 h 00', '22 h 00'];

function obStart() {
  OB = { step: 0, mode: 'create', via: null, email: '', pwd: '', name: '', level: null, goals: new Set(), minutes: 5, time: '19 h 00', notif: true, ready: false };
  obLast = -1;
  obRender();
}
function obClose() {
  clearTimeout(obTimer);
  onboard.replaceChildren();
  OB = null;
  // fin du parcours : on la note comme faite et on ouvre la première carte, dans le thème du moment
  try { localStorage.setItem('bourse-connexion-faite', '1'); } catch (e) {}
  version = versionDuTheme();
  segBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === 'A')));
  select.innerHTML = SCREENS.A.map(([n, label]) => '<option value="' + n + '">' + label + '</option>').join('');
  introSel.value = introChoice.A;
  defiSel.disabled = false;
  go('Carte');
}
function obScreen() {
  const s = OB_STEPS[OB.step];
  if (s === 'welcome') return {
    full: true,
    body: '<div style="position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:26px;text-align:center;padding:0 8px 34px">' +
      '<svg width="390" height="300" viewBox="0 0 390 300" aria-hidden="true" style="position:absolute;left:-20px;top:70px;opacity:.75"><path class="ob-wel-line" pathLength="1" d="M0 230 L40 220 L70 236 L110 210 L140 222 L180 170 L210 182 L250 120 L280 134 L320 70 L390 40" fill="none" stroke="#1C3B2A" stroke-width="3" stroke-linejoin="round"/></svg>' +
      '<div style="position:relative;display:flex;flex-direction:column;gap:12px"><h1 class="ob-h" style="font-size:36px">La finance,<br><span style="color:#2BD67B">carte après carte.</span></h1>' +
      '<p class="ob-sub" style="font-size:16px">5 minutes par jour pour comprendre la bourse, l’épargne et les entreprises. Sans jargon.</p></div>' +
      '<div class="ob-row" style="position:relative;justify-content:center;gap:16px;font-size:13px;color:#A9AEB6">' +
      '<span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:99px;background:#2BD67B"></span>Cartes courtes</span>' +
      '<span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:99px;background:#F5A524"></span>Quiz</span>' +
      '<span style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:99px;background:#8B7CF6"></span>Défis du jour</span></div></div>',
    foot: '<button type="button" class="ob-cta" data-ob="next">Commencer ' + OB_ICON.arrow + '</button><button type="button" class="ob-ghost" data-ob="account">J’ai déjà un compte</button>'
  };
  if (s === 'name') return {
    body: '<span class="ob-kicker">Faisons connaissance</span><h2 class="ob-h">Comment tu t’appelles ?</h2><p class="ob-sub">' + (OB.via && OB.via !== 'e-mail' ? 'Récupéré depuis ton compte ' + OB.via + '. Tu peux le modifier.' : 'On l’utilisera pour te saluer et personnaliser ton parcours.') + '</p>' +
      '<label for="obName" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Ton prénom</label>' +
      '<input id="obName" class="ob-input" type="text" autocomplete="given-name" maxlength="24" placeholder="Ton prénom" value="' + obEsc(OB.name) + '">',
    foot: '<button type="button" class="ob-cta" data-ob="next" id="obNext"' + (OB.name.trim() ? '' : ' disabled') + '>Continuer</button>'
  };
  if (s === 'level') return {
    body: '<span class="ob-kicker">Ton niveau</span><h2 class="ob-h">' + (OB.name.trim() ? obEsc(OB.name.trim()) + ', o' : 'O') + 'ù en es-tu en finance ?</h2>' +
      '<div style="display:flex;flex-direction:column;gap:10px;margin-top:4px">' + OB_LEVELS.map(([id, t, d, icon]) =>
        '<button type="button" class="ob-card' + (OB.level === id ? ' sel' : '') + '" data-ob="level" data-v="' + id + '" aria-pressed="' + (OB.level === id) + '">' + icon +
        '<span><b>' + t + '</b><small>' + d + '</small></span><span class="ob-check">' + (OB.level === id ? OB_ICON.check : '') + '</span></button>').join('') + '</div>',
    foot: '<button type="button" class="ob-cta" data-ob="next"' + (OB.level ? '' : ' disabled') + '>Continuer</button>'
  };
  if (s === 'goals') return {
    body: '<span class="ob-kicker">Tes objectifs</span><h2 class="ob-h">Qu’est-ce qui t’amène ici ?</h2><p class="ob-sub">Choisis-en autant que tu veux.</p>' +
      '<div class="ob-grid">' + OB_GOALS.map(([id, t, d, col, path]) => {
        const on = OB.goals.has(id);
        return '<button type="button" class="ob-tile' + (on ? ' sel' : '') + '" data-ob="goal" data-v="' + id + '" aria-pressed="' + on + '">' +
          '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>' +
          '<b>' + t + '</b><small>' + d + '</small><span class="ob-check">' + (on ? OB_ICON.check : '') + '</span></button>';
      }).join('') + '</div>',
    foot: '<button type="button" class="ob-cta" data-ob="next"' + (OB.goals.size ? '' : ' disabled') + '>Continuer' + (OB.goals.size ? ' · ' + OB.goals.size + ' choisi' + (OB.goals.size > 1 ? 's' : '') : '') + '</button>'
  };
  if (s === 'pace') return {
    body: '<span class="ob-kicker">Ton rythme</span><h2 class="ob-h">Combien de temps par jour ?</h2><p class="ob-sub">Tu pourras le changer à tout moment dans ton profil.</p>' +
      '<div style="display:flex;flex-direction:column;gap:10px">' + OB_PACE.map(([m, t, d]) => {
        const on = OB.minutes === m;
        const bars = [3, 5, 10, 15].map((v, k) => '<span style="width:6px;height:' + (8 + k * 6) + 'px;border-radius:3px;background:' + (v <= m ? '#2BD67B' : '#2A2D33') + '"></span>').join('');
        return '<button type="button" class="ob-card' + (on ? ' sel' : '') + '" data-ob="pace" data-v="' + m + '" aria-pressed="' + on + '">' +
          '<span style="width:56px;flex-shrink:0;font-family:\'Inter Tight\',sans-serif;font-size:26px;font-weight:800;text-align:center">' + m + '<small style="display:inline;font-size:13px;color:#8D929B;margin:0"> min</small></span>' +
          '<span><b>' + t + '</b><small>' + d + '</small></span><span style="margin-left:auto;display:flex;align-items:flex-end;gap:3px;height:28px">' + bars + '</span></button>';
      }).join('') + '</div>',
    foot: '<button type="button" class="ob-cta" data-ob="next">Continuer</button>'
  };
  if (s === 'reminder') return {
    body: '<span class="ob-kicker">Ton rappel</span><h2 class="ob-h">On te fait signe à quelle heure ?</h2><p class="ob-sub">Un petit rappel pour garder ta série. Un seul par jour, promis.</p>' +
      '<div style="display:flex;justify-content:center;padding:6px 0"><svg width="110" height="110" viewBox="0 0 40 40" aria-hidden="true" class="ob-pop"><circle cx="9" cy="9" r="5.5" fill="#FFB020"/><circle cx="31" cy="9" r="5.5" fill="#FFB020"/><path d="M12 34 L8 38 M28 34 L32 38" stroke="#C73E26" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="22" r="14" fill="#FF5A3C"/><circle cx="20" cy="22" r="10.5" fill="#FFF7EC"/><path d="M20 22 V15 M20 22 L25 25" stroke="#1B1340" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="22" r="1.8" fill="#1B1340"/></svg></div>' +
      '<div class="ob-row" role="group" aria-label="Heure du rappel">' + OB_TIMES.map(t => '<button type="button" class="ob-chip' + (OB.time === t && OB.notif ? ' sel' : '') + '" data-ob="time" data-v="' + t + '" aria-pressed="' + (OB.time === t && OB.notif) + '"' + (OB.notif ? '' : ' disabled style="opacity:.4"') + '>' + t + '</button>').join('') + '</div>' +
      '<div class="ob-switch"><span style="flex:1"><b style="display:block;font-size:15px">Notifications</b><small style="font-size:13px;color:#8D929B">Rappel quotidien et défi du jour</small></span>' +
      '<button type="button" class="ob-tog" role="switch" aria-checked="' + OB.notif + '" aria-label="Activer les notifications" data-ob="notif"></button></div>',
    foot: '<button type="button" class="ob-cta" data-ob="next">' + (OB.notif ? 'Activer le rappel à ' + OB.time : 'Continuer sans rappel') + '</button>'
  };
  if (s === 'account') {
    const login = OB.mode === 'login';
    return {
      body: '<span class="ob-kicker">' + (login ? 'Bon retour' : 'Ton compte') + '</span><h2 class="ob-h">' + (login ? 'Connecte-toi' : 'Crée ton compte en un instant') + '</h2>' +
        '<p class="ob-sub">' + (login ? 'Retrouve ta série, tes XP et tes médailles là où tu les as laissés.' : 'Ta série, tes XP et tes médailles te suivent sur tous tes appareils.') + '</p>' +
        '<div style="flex:1;display:flex;align-items:center;justify-content:center;gap:10px" aria-hidden="true">' +
        (login
          ? '<div class="ob-pop" style="width:100%;background:#14161A;border:1px solid #1C1F24;border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:16px"><div style="display:flex;align-items:center;justify-content:space-between"><span style="display:flex;flex-direction:column;gap:2px"><small style="font-size:12px;color:#8D929B;font-weight:600">Ta série</small><b style="font-family:\'Inter Tight\',sans-serif;font-size:26px;color:#F5A524">5 jours</b></span><span style="padding:6px 10px;border-radius:99px;background:#2A2113;color:#F5A524;font-size:12px;font-weight:700">Ne la casse pas !</span></div><div style="display:flex;justify-content:space-between"><span style="display:flex;flex-direction:column;align-items:center;gap:6px"><small style="font-size:11px;color:#8D929B;font-weight:600">L</small><span style="width:30px;height:30px;border-radius:99px;background:#2BD67B;display:flex;align-items:center;justify-content:center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#04200F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span></span><span style="display:flex;flex-direction:column;align-items:center;gap:6px"><small style="font-size:11px;color:#8D929B;font-weight:600">M</small><span style="width:30px;height:30px;border-radius:99px;background:#2BD67B;display:flex;align-items:center;justify-content:center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#04200F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span></span><span style="display:flex;flex-direction:column;align-items:center;gap:6px"><small style="font-size:11px;color:#8D929B;font-weight:600">M</small><span style="width:30px;height:30px;border-radius:99px;background:#2BD67B;display:flex;align-items:center;justify-content:center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#04200F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span></span><span style="display:flex;flex-direction:column;align-items:center;gap:6px"><small style="font-size:11px;color:#8D929B;font-weight:600">J</small><span style="width:30px;height:30px;border-radius:99px;background:#2BD67B;display:flex;align-items:center;justify-content:center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#04200F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span></span><span style="display:flex;flex-direction:column;align-items:center;gap:6px"><small style="font-size:11px;color:#8D929B;font-weight:600">V</small><span style="width:30px;height:30px;border-radius:99px;background:#2BD67B;display:flex;align-items:center;justify-content:center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#04200F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span></span><span style="display:flex;flex-direction:column;align-items:center;gap:6px"><small style="font-size:11px;color:#F2F3F5;font-weight:600">S</small><span style="width:30px;height:30px;border-radius:99px;border:2px dashed #F5A524;box-sizing:border-box"></span></span><span style="display:flex;flex-direction:column;align-items:center;gap:6px"><small style="font-size:11px;color:#8D929B;font-weight:600">D</small><span style="width:30px;height:30px;border-radius:99px;background:#1C1F24"></span></span></div><div style="display:flex;align-items:center;gap:10px;padding-top:12px;border-top:1px solid #1C1F24"><svg width="64" height="24" viewBox="0 0 64 24"><path d="M2 20 L12 16 L20 18 L30 10 L38 12 L48 6 L62 3" fill="none" stroke="#2BD67B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span style="font-size:13px;color:#A9AEB6"><b style="color:#F2F3F5">340 XP</b> et ta progression sont sauvegardés</span></div></div>'
          : ['<b style="font-family:\'Inter Tight\',sans-serif;font-size:20px;color:#F5A524">Jour 1</b><small style="font-size:11px;color:#8D929B">série</small>',
             '<b style="font-family:\'Inter Tight\',sans-serif;font-size:20px;color:#2BD67B">0 XP</b><small style="font-size:11px;color:#8D929B">pour l’instant</small>',
             '<b style="font-family:\'Inter Tight\',sans-serif;font-size:20px;color:#A99BFF">Niv. 1</b><small style="font-size:11px;color:#8D929B">Curieux</small>']
            .map((c, k) => '<span class="ob-pop" style="animation-delay:' + (k * 0.08) + 's;padding:10px 14px;border-radius:14px;background:#14161A;display:flex;flex-direction:column;align-items:center;gap:2px">' + c + '</span>').join('')) + '</div>',
      foot: '<button type="button" class="ob-acc light" data-ob="prov" data-v="Apple"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style="margin-top:-3px"><path fill="currentColor" d="M16.37 1.43c0 1.14-.49 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8C4 18.38 2.96 15.57 2.96 12.92c0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z"/></svg>Continuer avec Apple</button>' +
        '<button type="button" class="ob-acc" data-ob="prov" data-v="Google"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>Continuer avec Google</button>' +
        '<div class="ob-or">ou</div>' +
        '<button type="button" class="ob-acc" data-ob="mail"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>Continuer avec une adresse e-mail</button>' +
        (login ? '<button type="button" class="ob-ghost" data-ob="mode" data-v="create">Pas encore de compte ? Crée-le</button>'
               : '<p class="ob-legal">En continuant, tu acceptes les conditions d’utilisation et la politique de confidentialité.</p>')
    };
  }
  if (s === 'email') {
    const login = OB.mode === 'login';
    return {
      body: '<span class="ob-kicker">' + (login ? 'Connexion' : 'Ton compte') + '</span><h2 class="ob-h">' + (login ? 'Connecte-toi avec ton e-mail' : 'Crée ton compte avec ton e-mail') + '</h2>' +
        '<label class="ob-lbl" for="obMail">Adresse e-mail</label><input id="obMail" class="ob-input" type="email" inputmode="email" autocomplete="email" placeholder="prenom@exemple.fr" value="' + obEsc(OB.email) + '">' +
        '<label class="ob-lbl" for="obPwd">Mot de passe</label><input id="obPwd" class="ob-input" type="password" autocomplete="' + (login ? 'current-password' : 'new-password') + '" placeholder="' + (login ? 'Ton mot de passe' : '8 caractères minimum') + '" value="' + obEsc(OB.pwd) + '">' +
        (login ? '' : '<div class="ob-meter" id="obMeter" aria-live="polite">' + obMeterHTML() + '</div>') +
        (login ? '<button type="button" class="ob-ghost" style="align-self:flex-start;padding:0;height:auto" data-ob="noop">Mot de passe oublié ?</button>' : ''),
      foot: '<button type="button" class="ob-cta" id="obMailGo" data-ob="mailgo"' + (obMailOk() ? '' : ' disabled') + '>' + (login ? 'Se connecter' : 'Créer mon compte') + '</button>'
    };
  }
  // plan
  const lvl = { zero: ['Niveau 1 · Les bases', '1.1', 'La finance, c’est quoi ?', 'Curieux'], bases: ['Niveau 1 · Les bases', '1.3', 'Qu’est-ce qu’une action ?', 'Curieux'],
    invest: ['Niveau 2 · Les marchés', '2.1', 'Comment fonctionne la bourse ?', 'Épargnant'], pro: ['Niveau 4 · Finance d’entreprise', '4.1', 'Lire un bilan', 'Investisseur'] }[OB.level || 'zero'];
  const who = OB.name.trim() ? obEsc(OB.name.trim()) : 'toi';
  if (!OB.ready) return {
    full: true,
    body: '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding:0 20px;text-align:center">' +
      '<svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="#1C1F24" stroke-width="8"/><circle class="ob-ring" cx="42" cy="42" r="34" fill="none" stroke="#2BD67B" stroke-width="8" stroke-linecap="round" stroke-dasharray="60 214"/></svg>' +
      '<h2 class="ob-h" style="font-size:24px">Je prépare ton parcours…</h2>' +
      '<ul class="ob-steps" style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;font-size:15px;color:#A9AEB6">' +
      ['Je choisis ton point de départ', 'J’adapte les cartes à tes objectifs', 'Je règle ton objectif quotidien'].map((t, k) =>
        '<li style="animation-delay:' + (0.3 + k * 0.5) + 's;display:flex;align-items:center;gap:10px"><span style="width:20px;height:20px;border-radius:99px;background:#2BD67B;display:flex;align-items:center;justify-content:center">' + OB_ICON.check + '</span>' + t + '</li>').join('') + '</ul></div>',
    foot: ''
  };
  const goals = [...OB.goals].map(g => OB_GOALS.find(x => x[0] === g)).filter(Boolean);
  const cards = OB_PACE.find(p => p[0] === OB.minutes)[2].replace('≈ ', '');
  return {
    full: true,
    body: '<div style="flex:1;display:flex;flex-direction:column;gap:14px;padding:26px 20px 0" class="ob-pop">' +
      '<span class="ob-kicker">C’est prêt</span><h2 class="ob-h">Ton parcours est prêt, <span style="color:#2BD67B">' + who + '</span> !</h2>' +
      '<div style="background:#2BD67B;color:#04200F;border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:8px">' +
      '<span style="font-size:11px;font-weight:700;letter-spacing:.08em;opacity:.75">TON POINT DE DÉPART · ' + lvl[0].toUpperCase() + '</span>' +
      '<span style="font-family:\'Inter Tight\',sans-serif;font-size:23px;font-weight:800;line-height:1.1">' + lvl[1] + ' · ' + lvl[2] + '</span>' +
      '<span style="font-size:13px;font-weight:600;opacity:.8">Ta première carte t’attend</span></div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">' +
      '<div style="background:#14161A;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:2px"><small style="font-size:11px;color:#8D929B">Chaque jour</small><b style="font-family:\'Inter Tight\',sans-serif;font-size:18px">' + OB.minutes + ' min</b><small style="font-size:11px;color:#8D929B">' + cards + '</small></div>' +
      '<div style="background:#14161A;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:2px"><small style="font-size:11px;color:#8D929B">Rappel</small><b style="font-family:\'Inter Tight\',sans-serif;font-size:18px">' + (OB.notif ? OB.time : 'Aucun') + '</b><small style="font-size:11px;color:#8D929B">' + (OB.notif ? 'chaque jour' : 'modifiable') + '</small></div>' +
      '<div style="background:#14161A;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:2px"><small style="font-size:11px;color:#8D929B">Titre</small><b style="font-family:\'Inter Tight\',sans-serif;font-size:18px;color:#A99BFF">Niv. 1</b><small style="font-size:11px;color:#8D929B">' + lvl[3] + '</small></div></div>' +
      (goals.length ? '<div style="display:flex;flex-direction:column;gap:8px"><small style="font-size:12px;font-weight:700;color:#8D929B;letter-spacing:.06em">TES OBJECTIFS</small><div class="ob-row">' +
        goals.map(g => '<span style="height:34px;padding:0 12px;border-radius:999px;background:#14161A;display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600"><span style="width:8px;height:8px;border-radius:99px;background:' + g[3] + '"></span>' + g[1] + '</span>').join('') + '</div></div>' : '') +
      '</div>',
    foot: '<button type="button" class="ob-cta" data-ob="finish">Commencer ma première carte ' + OB_ICON.arrow + '</button>'
  };
}
const OB_RULES = [['len', '8 caractères min.', p => p.length >= 8], ['case', 'Maj. et minuscule', p => /[a-z]/.test(p) && /[A-Z]/.test(p)],
  ['num', 'Un chiffre', p => /\d/.test(p)], ['sym', 'Un symbole', p => /[^A-Za-z0-9]/.test(p)]];
const OB_LEVELS_PWD = [['Trop court', '#FF5A3C'], ['Faible', '#FF5A3C'], ['Moyen', '#F5A524'], ['Solide', '#2BD67B'], ['Très solide', '#2BD67B']];
function obPwdScore(p) {
  if (!p) return -1;
  if (p.length < 8) return 0;
  let sc = OB_RULES.filter(r => r[2](p)).length;          // 1 à 4
  if (p.length >= 12 && sc < 4) sc++;
  return Math.min(4, sc);
}
function obMeterHTML() {
  const p = OB.pwd, sc = obPwdScore(p);
  const fill = sc <= 0 ? (sc === 0 ? 1 : 0) : sc;
  const col = sc < 0 ? '#24272D' : OB_LEVELS_PWD[sc][1];
  return '<div class="bars" aria-hidden="true">' + [0, 1, 2, 3].map(k => '<i style="background:' + (k < fill ? col : '#24272D') + '"></i>').join('') + '</div>' +
    '<div class="lab"><span>Sécurité du mot de passe</span><b style="color:' + (sc < 0 ? '#5E636C' : col) + '">' + (sc < 0 ? '—' : OB_LEVELS_PWD[sc][0]) + '</b></div>' +
    '<ul class="ob-rules">' + OB_RULES.map(r => '<li class="' + (r[2](p) ? 'ok' : '') + '"><span>' + (r[2](p) ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#04200F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>' : '') + '</span>' + r[1] + '</li>').join('') + '</ul>';
}
function obMailOk() { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(OB.email.trim()) && OB.pwd.length >= (OB.mode === 'login' ? 1 : 8); }
function obRender() {
  const sc = obScreen();
  const st = OB_STEPS[OB.step];
  const anim = obLast !== OB.step || st === 'plan';
  obLast = OB.step;
  const pv = OB_PROG[st] || 0;
  const prog = pv ? Array.from({ length: 6 }, (_, k) => '<i class="' + (k < pv ? 'on' : '') + '"></i>').join('') : '';
  if (version === 'D') select.value = st;
  const top = sc.full ? '' : '<div class="ob-top"><button type="button" class="ob-back" data-ob="back" aria-label="Retour">' + OB_ICON.back + '</button>' +
    '<div class="ob-prog" aria-label="Étape ' + pv + ' sur 6">' + prog + '</div>' +
    (st === 'goals' || st === 'pace' || st === 'reminder' ? '<button type="button" class="ob-skip" data-ob="next">Passer</button>' : '') + '</div>';
  onboard.innerHTML = '<div class="ob" role="dialog" aria-label="Première connexion">' + top +
    '<div class="ob-body' + (anim ? '' : '" style="animation:none') + '">' + sc.body + '</div>' +
    (sc.foot ? '<div class="ob-foot">' + sc.foot + '</div>' : '') + '</div>';
  const inp = onboard.querySelector('#obName');
  if (inp) {
    inp.addEventListener('input', () => { OB.name = inp.value; const b = onboard.querySelector('#obNext'); if (b) b.disabled = !inp.value.trim(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value.trim()) { OB.step++; obRender(); } });
    if (anim) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 350);
  }
  const mail = onboard.querySelector('#obMail'), pwd = onboard.querySelector('#obPwd');
  if (mail && pwd) {
    const upd = () => { OB.email = mail.value; OB.pwd = pwd.value; const b = onboard.querySelector('#obMailGo'); if (b) b.disabled = !obMailOk(); const m = onboard.querySelector('#obMeter'); if (m) m.innerHTML = obMeterHTML(); };
    mail.addEventListener('input', upd); pwd.addEventListener('input', upd);
    if (anim) setTimeout(() => { try { mail.focus({ preventScroll: true }); } catch (e) {} }, 350);
  }
  if (st === 'plan' && !OB.ready) { clearTimeout(obTimer); obTimer = setTimeout(() => { OB.ready = true; obRender(); }, 2200); }
}
onboard.addEventListener('click', e => {
  const b = e.target.closest('[data-ob]');
  if (!b || b.disabled || !OB) return;
  const k = b.getAttribute('data-ob'), v = b.getAttribute('data-v');
  const st = OB_STEPS[OB.step];
  if (k === 'next') {
    if (st === 'welcome') { OB.mode = 'create'; obGoto('account'); }
    else { OB.step = Math.min(OB.step + 1, OB_STEPS.length - 1); if (OB_STEPS[OB.step] === 'plan') OB.ready = false; }
  }
  else if (k === 'back') {
    if (st === 'account') obGoto('welcome');
    else if (st === 'email') obGoto('account');
    else if (st === 'name') obGoto(OB.via === 'e-mail' ? 'email' : 'account');
    else OB.step = Math.max(0, OB.step - 1);
  }
  else if (k === 'account') { OB.mode = 'login'; obGoto('account'); }
  else if (k === 'mode') OB.mode = v;
  else if (k === 'prov') {
    if (OB.mode === 'login') { obClose(); return; }
    OB.via = v; if (!OB.name.trim()) OB.name = 'Maximilien'; obGoto('name');
  }
  else if (k === 'mail') obGoto('email');
  else if (k === 'mailgo') { if (OB.mode === 'login') { obClose(); return; } OB.via = 'e-mail'; obGoto('name'); }
  else if (k === 'noop') return;
  else if (k === 'level') OB.level = v;
  else if (k === 'goal') { OB.goals.has(v) ? OB.goals.delete(v) : OB.goals.add(v); }
  else if (k === 'pace') OB.minutes = Number(v);
  else if (k === 'time') OB.time = v;
  else if (k === 'notif') OB.notif = !OB.notif;
  else if (k === 'finish') { obClose(); return; }
  obRender();
});
