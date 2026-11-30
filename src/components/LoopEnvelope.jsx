import { THEMES, themeVars } from '../lib/themes'
import InvitationCard from './InvitationCard'

// Enveloppe qui s'ouvre en boucle (vitrine de la page d'accueil)
export default function LoopEnvelope({ event, delay = 0 }) {
  const t = THEMES[event.theme] || THEMES.champetre
  const initial = (event.contenu?.nom || '?').charAt(0).toUpperCase()
  const d = { animationDelay: delay + 's' }
  return (
    <div className="loop-env inv" style={{ ...themeVars(t), background: 'transparent', minHeight: 0 }} aria-hidden="true">
      <div className="le-stage">
        <div className="env-back" style={{ background: t.env }}><div className="liner" style={{ background: t.liner }} /></div>
        <div className="flap le-flap" style={d}><div className="flap-rot le-rot" style={d}>
          <svg className="face out" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 0H400L212 96Q200 102 188 96Z" fill={t.env} stroke={t.envLine} strokeWidth="1.2" /></svg>
          <svg className="face in" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 0H400L212 96Q200 102 188 96Z" fill={t.liner} /></svg>
        </div></div>
        <svg className="env-front" viewBox="0 0 400 270" preserveAspectRatio="none">
          <path d="M0 0L196 150Q200 153 204 150L400 0V264Q400 270 394 270H6Q0 270 0 264Z" fill={t.envFront} />
          <path d="M0 270L178 136M400 270L222 136" stroke={t.envLine} strokeWidth="1.3" fill="none" />
        </svg>
        <div className="seal le-seal" style={{ ...d, background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${t.seal} 75%, white), ${t.seal} 60%)`, color: t.sealInk }}><span style={{ fontFamily: t.script }}>{initial}</span></div>
        <div className="card-clip"><div className="icard le-card" style={d}><InvitationCard event={event} /></div></div>
      </div>
    </div>
  )
}
