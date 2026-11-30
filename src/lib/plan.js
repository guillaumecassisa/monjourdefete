// Gratuit + options payantes.
// Tant que le paiement n'est pas branché, PAYWALL = false : tout est utilisable,
// les fonctions premium sont simplement signalées par un badge.
export const PAYWALL = false

export const FREE_QUIZ_MAX = 10

export const PREMIUM_FEATURES = {
  theme: 'Thèmes Bohème et Élégant',
  musique: 'Musique d’ambiance',
  photos: 'Mur photos partagé',
  ecran: 'Écran géant du jour J',
  quiz: `Quiz de plus de ${FREE_QUIZ_MAX} questions`,
  marque: 'Sans la mention « Créé avec Mon Jour de Fête »',
}

export const canUse = (event, feature) => !PAYWALL || !!event?.premium || !feature
