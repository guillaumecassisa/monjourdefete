// Thèmes d'invitation. "premium" = option payante (voir plan.js).
export const THEMES = {
  champetre: {
    nom: 'Champêtre', premium: false, desc: 'Feuillages aquarelle, tons sauge et crème',
    bg: '#f7f4ee', card: '#fdfbf7', ink: '#6b5d4f', soft: '#a39183', accent: '#8fa07f',
    env: '#e7dccd', envFront: '#f2ebe1', envLine: '#dcd0c0', liner: '#e7ecdf', seal: '#9aa58c', sealInk: '#fbf6ef',
    script: "'Sacramento', cursive", caps: "'Marcellus', serif", body: "'Cormorant Garamond', serif",
    music: 'kalimba',
  },
  boheme: {
    nom: 'Bohème', premium: true, desc: 'Pivoines roses et eucalyptus',
    bg: '#fbf5f1', card: '#fffaf7', ink: '#7a5a55', soft: '#b79690', accent: '#d9928a',
    env: '#f0dcd4', envFront: '#f7e8e2', envLine: '#e6cbc1', liner: '#f6e1dc', seal: '#cf8e86', sealInk: '#fff6f2',
    script: "'Great Vibes', cursive", caps: "'Marcellus', serif", body: "'Cormorant Garamond', serif",
    music: 'piano',
  },
  elegant: {
    nom: 'Élégant', premium: true, desc: 'Ivoire, vert profond et filets dorés',
    bg: '#f3f0e8', card: '#fffdf8', ink: '#24302f', soft: '#8a7f6a', accent: '#b8975a',
    env: '#22302f', envFront: '#2c3d3b', envLine: '#3c504d', liner: '#b8975a', seal: '#b8975a', sealInk: '#fffaf0',
    script: "'Great Vibes', cursive", caps: "'Playfair Display', serif", body: "'Playfair Display', serif",
    music: 'piano',
  },
  confettis: {
    nom: 'Confettis', premium: false, desc: 'Coloré et joyeux, parfait pour les anniversaires',
    bg: '#fff7ec', card: '#ffffff', ink: '#3b3561', soft: '#7d78a8', accent: '#ff7a59',
    env: '#ffcf5c', envFront: '#ffdc85', envLine: '#f3bf45', liner: '#ff9fb2', seal: '#ff7a59', sealInk: '#ffffff',
    script: "'Pacifico', cursive", caps: "'Quicksand', sans-serif", body: "'Quicksand', sans-serif",
    music: 'ukulele',
  },
}
export const themeOf = (id) => THEMES[id] || THEMES.champetre

export const themeVars = (t) => ({
  '--bg': t.bg, '--card': t.card, '--ink': t.ink, '--soft': t.soft, '--accent': t.accent,
  '--script': t.script, '--caps': t.caps, '--body': t.body,
})
