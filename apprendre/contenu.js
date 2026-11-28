/* ==========================================================================
   apprendre/contenu.js — le contenu du menu Apprendre (niveaux, chapitres, cartes)
   Lu par l'accueil (index.html), le parcours, les cartes et le profil.

   Un chapitre :
     { id, titre, nbCartes }           → chapitre prévu, pas encore écrit (affiché verrouillé)
     { id, titre, cartes: [ … ] }      → chapitre jouable
     { id, titre, test: true, … }      → test de fin de niveau (pas encore écrit)
   Une carte : { type, vue, … }
     type : 'schema' | 'graphique' | 'question'   (sert à « Ensuite : … » et aux couleurs)
     vue  : nom du bloc à afficher dans apprendre/carte.html (<sc-if value="{{ vues.<vue> }}">)
     question : bonne = id de la bonne réponse, xp = XP gagnée si juste
   ========================================================================== */
window.CONTENU = {
  nbNiveaux: 5,
  niveaux: [
    {
      n: 1,
      titre: 'Les bases de la finance',
      court: 'Les bases',
      etapes: [
        { id: 'finance', titre: "La finance, c'est quoi ?", nbCartes: 6 },
        { id: 'epargne', titre: 'Épargne et intérêts', nbCartes: 7 },
        {
          id: 'action',
          titre: "Qu'est-ce qu'une action ?",
          cartes: [
            { type: 'schema', vue: 'partEntreprise' },
            { type: 'question', vue: 'quellePart', bonne: 'b', xp: 10 },
            { type: 'graphique', vue: 'offreDemande' },
            { type: 'schema', vue: 'deuxFacons' },
            { type: 'question', vue: 'vraiFauxValeur', bonne: 'f', xp: 10 }
          ]
        },
        { id: 'obligations', titre: 'Les obligations', nbCartes: 6 },
        { id: 'enveloppes', titre: 'PEA, CTO, assurance-vie', nbCartes: 8 },
        { id: 'test1', titre: 'Test du niveau 1', test: true, nbQuestions: 10, xp: 100 }
      ]
    },
    { n: 2, titre: 'Les marchés financiers', etapes: [] },
    { n: 3, titre: 'Analyser une courbe', etapes: [] },
    { n: 4, titre: "Finance d'entreprise", etapes: [] }
  ]
};
