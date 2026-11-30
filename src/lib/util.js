export const TYPES = {
  mariage: { label: 'Mariage', emoji: '💍', surtitre: 'Nous avons la joie de vous convier à notre', soustitre: 'mariage', nomEx: 'Julie & Marc', signature: 'Julie & Marc' },
  bapteme: { label: 'Baptême', emoji: '🕊️', surtitre: 'Nous avons la joie de vous convier au baptême de', soustitre: '', nomEx: 'Léon', signature: 'Léon & ses parents' },
  anniversaire: { label: 'Anniversaire', emoji: '🎂', surtitre: 'Venez fêter', soustitre: 'ses 30 ans !', nomEx: 'Sophie', signature: 'Sophie' },
  naissance: { label: 'Naissance', emoji: '🍼', surtitre: 'Bienvenue à', soustitre: 'venez fêter son arrivée', nomEx: 'Rose', signature: 'Rose & ses parents' },
  communion: { label: 'Communion', emoji: '✨', surtitre: 'Nous avons la joie de vous convier à la communion de', soustitre: '', nomEx: 'Lucas', signature: 'Lucas & sa famille' },
  fete: { label: 'Fête', emoji: '🎉', surtitre: 'Vous êtes invités à', soustitre: '', nomEx: 'La grande fête', signature: '' },
}

export const slugify = (s) =>
  String(s || 'fete').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, 'et').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'fete'

export const randomId = (n = 4) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('')

const fmtDay = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' })
const fmtMonth = new Intl.DateTimeFormat('fr-FR', { month: 'long' })
export function dateParts(iso) {
  if (!iso) return null
  const d = new Date(iso)
  return {
    jour: fmtDay.format(d), num: d.getDate(), mois: fmtMonth.format(d), annee: d.getFullYear(),
    heure: d.getHours() || d.getMinutes() ? `${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}` : '',
  }
}
export const longDate = (iso) => {
  const p = dateParts(iso); if (!p) return ''
  return `${p.jour} ${p.num} ${p.mois} ${p.annee}${p.heure ? ' à ' + p.heure : ''}`
}
export const shortDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

// <input type="datetime-local"> <-> ISO
export const toLocalInput = (iso) => {
  if (!iso) return ''
  const d = new Date(iso); const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}
export const fromLocalInput = (v) => (v ? new Date(v).toISOString() : null)

export const mapsLink = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

export const fmtDuree = (ms) => { const t = Math.round(ms / 1000); return t < 60 ? `${t} s` : `${Math.floor(t / 60)} min ${String(t % 60).padStart(2, '0')}` }

// reconnaissance d'un invité dans une réponse
export const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const STOP = new Set(['tatie', 'tata', 'tonton', 'tante', 'oncle', 'papi', 'mamie', 'famille'])
export const guestKey = (nom) => { const w = norm(nom).split(' ').filter(Boolean); const k = w.filter((x) => !STOP.has(x)); return (k.length ? k : w).join(' ') }
export function guestStatus(inv, rsvps) {
  if (inv.statut_manuel === 'aucune') return null
  if (inv.statut_manuel) return inv.statut_manuel
  const k = guestKey(inv.nom); if (!k) return null
  let best = null
  for (const r of rsvps) {
    if ((' ' + norm(r.nom) + ' ').includes(' ' + k + ' ') && (!best || r.created_at > best.created_at)) best = r
  }
  return best ? (best.presence ? 'present' : 'absent') : null
}

// photo : redimensionnement avant envoi
export async function compressImage(file, max = 1600, quality = 0.82) {
  const bmp = await createImageBitmap(file).catch(() => null)
  if (!bmp) return file
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return await new Promise((res) => c.toBlob((b) => res(b || file), 'image/jpeg', quality))
}
