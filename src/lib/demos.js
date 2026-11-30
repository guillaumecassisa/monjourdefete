// Invitations d'exemple (affichées sans base de données)
const inDays = (n, h = 15) => { const d = new Date(Date.now() + n * 864e5); d.setHours(h, 0, 0, 0); return d.toISOString() }
const deadline = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)

export const DEMOS = {
  champetre: {
    type: 'mariage', titre: 'Julie & Marc',
    contenu: { surtitre: 'Nous avons la joie de vous convier à notre', nom: 'Julie & Marc', soustitre: 'mariage', lieu: 'Domaine des Oliviers\nProvence', phrase: 'Nous comptons sur vous !', signature: 'Julie & Marc', intro: 'un grand jour se prépare…',
      message: 'Après huit belles années, nous avons décidé de nous dire oui, entourés de ceux que nous aimons.',
      programme: [{ heure: '15h00', titre: 'Cérémonie laïque', lieu: 'Domaine des Oliviers', adresse: 'Aix-en-Provence' }, { heure: '17h30', titre: 'Cocktail', lieu: 'Dans les jardins', adresse: '' }, { heure: '20h00', titre: 'Dîner & soirée', lieu: 'La grande salle', adresse: '' }],
      infos: 'Dress code : champêtre chic\nHébergements à 5 minutes du domaine' },
  },
  boheme: {
    type: 'bapteme', titre: 'Rose',
    contenu: { surtitre: 'Nous avons la joie de vous convier au baptême de', nom: 'Rose', lieu: 'Église Saint-Pierre\nsuivi d’un déjeuner', phrase: 'Avec tout notre amour', signature: 'Rose & ses parents', intro: 'une petite fleur à fêter…',
      programme: [{ heure: '11h00', titre: 'Cérémonie', lieu: 'Église Saint-Pierre', adresse: '' }, { heure: '12h30', titre: 'Déjeuner', lieu: 'Le Mas des Roses', adresse: '' }] },
  },
  elegant: {
    type: 'mariage', titre: 'Clara & Hugo',
    contenu: { surtitre: 'Ensemble, avec leurs familles', nom: 'Clara & Hugo', soustitre: 'se marient', lieu: 'Château de la Tour', phrase: 'Réponse souhaitée', signature: 'Clara & Hugo', intro: 'une soirée inoubliable…',
      programme: [{ heure: '16h00', titre: 'Cérémonie', lieu: 'Chapelle du château', adresse: '' }, { heure: '19h00', titre: 'Dîner de gala', lieu: 'Salle des Glaces', adresse: '' }],
      infos: 'Tenue de soirée souhaitée' },
  },
  confettis: {
    type: 'anniversaire', titre: 'Sophie',
    contenu: { surtitre: 'Venez fêter', nom: 'Sophie', soustitre: 'ses 30 ans !', lieu: 'La Guinguette du port', phrase: 'Ça va être la fête !', signature: 'Sophie', intro: 'surprise, c’est la fête…',
      programme: [{ heure: '19h00', titre: 'Apéro géant', lieu: 'La Guinguette du port', adresse: '' }, { heure: '22h00', titre: 'On danse !', lieu: '', adresse: '' }] },
  },
}

export function demoEvent(theme) {
  const d = DEMOS[theme] || DEMOS.champetre
  return {
    id: 'demo', slug: 'demo-' + theme, theme: DEMOS[theme] ? theme : 'champetre', premium: false, published: true, demo: true, quiz_count: 0,
    date_event: inDays(120, theme === 'confettis' ? 19 : 15), rsvp_deadline: deadline(90),
    type: d.type, titre: d.titre, contenu: d.contenu,
    options: { rsvp: true, rsvp_personnes: true, rsvp_enfants: true, rsvp_message: true, musique: true },
  }
}
