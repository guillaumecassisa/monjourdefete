import { themeOf } from '../lib/themes'
import { dateParts } from '../lib/util'
import { photoUrl } from '../lib/supabase'

// confettis déterministes (même dessin à chaque affichage)
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }
const CONFETTI = (() => {
  const r = seeded(42), cols = ['#ff7a59', '#ffcf5c', '#5ec2b7', '#9b8cf2', '#ff9fb2', '#7ac46b']
  return Array.from({ length: 46 }, (_, i) => {
    const top = i % 2 ? r() * 13 : 87 + r() * 12
    return { left: r() * 100, top, w: 1.4 + r() * 2.2, h: 0.8 + r() * 1.4, rot: r() * 180, c: cols[i % cols.length], round: r() > 0.6 }
  })
})()

function Deco({ theme }) {
  if (theme === 'champetre') return <>
    <img className="deco" src="/img/branch.webp" alt="" style={{ left: '-6%', top: '-5%', width: '92%' }} />
    <img className="deco" src="/img/palm.webp" alt="" style={{ right: '-11%', bottom: '-8%', width: '24%', transform: 'rotate(-150deg)' }} />
    <img className="deco" src="/img/palm.webp" alt="" style={{ left: '-12%', bottom: '-10%', width: '22%', transform: 'rotate(150deg)' }} />
    <img className="deco" src="/img/leaf.webp" alt="" style={{ right: '6%', top: '14%', width: '13%', transform: 'rotate(-35deg)' }} />
  </>
  if (theme === 'boheme') return <>
    <img className="deco" src="/img/bouquet.webp" alt="" style={{ left: '-9%', top: '-7%', width: '68%' }} />
    <img className="deco" src="/img/brin.webp" alt="" style={{ right: '-4%', bottom: '-2%', width: '54%', transform: 'rotate(180deg)' }} />
  </>
  if (theme === 'elegant') return <>
    <div className="frame" />
    <svg className="deco" viewBox="0 0 200 40" style={{ left: '30%', width: '40%', top: '7.5%' }}><g fill="none" stroke="var(--accent)" strokeWidth="1.2"><path d="M0 20h70M130 20h70" /><path d="M100 6l14 14-14 14-14-14z" /><circle cx="100" cy="20" r="4" fill="var(--accent)" /><path d="M70 20c10-10 20-10 30 0M130 20c-10 10-20 10-30 0" /></g></svg>
    <svg className="deco" viewBox="0 0 200 40" style={{ left: '30%', width: '40%', bottom: '7.5%', transform: 'rotate(180deg)' }}><g fill="none" stroke="var(--accent)" strokeWidth="1.2"><path d="M0 20h70M130 20h70" /><path d="M100 6l14 14-14 14-14-14z" /><circle cx="100" cy="20" r="4" fill="var(--accent)" /></g></svg>
  </>
  if (theme === 'confettis') return <>
    {CONFETTI.map((c, i) => <span key={i} className="confetti" style={{ left: c.left + '%', top: c.top + '%', width: c.w + 'cqw', height: (c.round ? c.w : c.h) + 'cqw', background: c.c, transform: `rotate(${c.rot}deg)`, borderRadius: c.round ? '50%' : '2px' }} />)}
  </>
  return null
}

export default function InvitationCard({ event }) {
  const t = themeOf(event.theme)
  const c = event.contenu || {}
  const nom = c.nom || 'Votre nom'
  const nmSize = Math.max(10, Math.min(23, 150 / Math.max(4, nom.length)))
  const p = dateParts(event.date_event)
  const hasPhoto = !!c.photo
  return (
    <div className="card-inner">
      <Deco theme={event.theme in { champetre: 1, boheme: 1, elegant: 1, confettis: 1 } ? event.theme : 'champetre'} />
      <div className="card-txt" style={hasPhoto ? { inset: '11% 10% 9%' } : null}>
        {hasPhoto && <img className="photo" src={photoUrl(c.photo)} alt="" />}
        {c.surtitre && <div className="k">{c.surtitre}</div>}
        <div className="nm" style={{ fontSize: (hasPhoto ? nmSize * 0.82 : nmSize) + 'cqw' }}>{nom}</div>
        {c.soustitre && <div className="st">{c.soustitre}</div>}
        {p && <div className="dt">
          <div className="m">{p.mois} {p.annee}</div>
          <div className="d" style={{ fontSize: (p.heure ? 4.4 : 4.8) + 'cqw' }}>{p.jour} |{p.num}|{p.heure ? ` à ${p.heure}` : ''}</div>
        </div>}
        {c.lieu && <div className="pl">{c.lieu.split('\n').map((l, i) => <div key={i}>{l}</div>)}</div>}
        {c.phrase && <div className="sg" style={{ fontFamily: t.script, fontSize: (event.theme === 'confettis' ? 6.2 : 8.5) + 'cqw' }}>{c.phrase}</div>}
      </div>
    </div>
  )
}

