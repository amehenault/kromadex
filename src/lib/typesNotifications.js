export const TYPES_NOTIFS = [
  { cle: 'activites', label: 'Nouvelles activités (bingos, épreuves, aventures, tournois)' },
  { cle: 'missives', label:'Nouvelles missives' },
  { cle: 'reponses', label: 'Réponses à mes demandes d’aide' },
  { cle: 'combats', label: 'Invitations à un duel et nouvelles joutes' },
  { cle: 'verdicts', label: 'Verdicts à rendre (duels, joutes, tournois)' },
  { cle: 'abonnement', label: 'Mon abonnement Kromadex+' },
  { cle: 'demandes', label: 'Nouvelles demandes dans Aide', postes: ['admin'] },
  { cle: 'inscriptions', label: 'Nouvelles inscriptions (Lancement)', postes: ['admin'] },
  { cle: 'missivesAttente', label: 'Missives de Sentinelles à approuver', postes: ['admin'] },
  { cle: 'rappels', label: 'Activités à planifier (chaque jour si en retard, sinon aux 2 jours)', postes: ['admin'] },
  { cle: 'validation', label: 'Cases de bingo à valider', postes: ['admin', 'modo'] },
  { cle: 'douteuses', label: 'Couleurs douteuses qui ont maintenant un coloriage', postes: ['admin'] },
  { cle: 'signalements', label: 'Contenu signalé (coloriages, commentaires, profils, mots-clefs)', postes: ['admin', 'modo'] },
];

export const typesPour = (role) => TYPES_NOTIFS.filter((t) => !t.postes || t.postes.includes(role));
