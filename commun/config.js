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

  // Premier lancement : true = données de démonstration (comme les maquettes),
  // false = on part de zéro. Pour repartir de zéro sur un appareil : ajouter ?reinitialiser=vide à l'adresse.
  donneesDemo: true,

  // Prénom affiché sur le profil
  utilisateur: { prenom: 'Maximilien' }
};
