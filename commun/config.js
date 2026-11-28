/* ==========================================================================
   commun/config.js — réglages globaux de l'appli
   ⚠️ Fichier commun : prévenir les autres avant de le modifier (voir README).
   ========================================================================== */
window.CONFIG = {
  // Ambiance de Noël (neige, guirlande, tasses de chocolat à la place des flammes)
  //   'auto'   : active du 15 novembre au 6 janvier
  //   'noel'   : toujours active      'normal' : jamais active
  saison: 'auto',

  // Animation d'ouverture sur l'accueil (une fois par visite)
  //   'auto' : une intro de Noël au hasard pendant la saison, sinon « ligne »
  //   'ligne' | 'sapin' | 'traineau' | 'cadeau' | 'aucune'
  intro: 'auto',

  // Défi du jour après l'intro
  //   'alternance' (mot du jour → révision → actualité) | 'mot' | 'revision' | 'actu' | 'aucun'
  defi: 'alternance',

  // Utilisateur de démonstration (en attendant de vraies données)
  utilisateur: { prenom: 'Maximilien', xp: 240, serie: 4 }
};
