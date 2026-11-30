import { useEffect, useRef } from 'react'
import { THEMES, themeVars } from '../lib/themes'
import InvitationCard from './InvitationCard'

// Enveloppe en fond de page : elle s'ouvre au fil du défilement et l'invitation en sort.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1)
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const lerp = (a, b, t) => a + (b - a) * t

export default function BackdropEnvelope({ event }) {
  const t = THEMES[event.theme] || THEMES.champetre
  const r = { stage: useRef(), flap: useRef(), flaprot: useRef(), seal: useRef(), clip: useRef(), card: useRef() }
  useEffect(() => {
    const R = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.current]))
    const eps = [...R.stage.querySelectorAll('.ep')]
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let G = {}, ticking = false
    function layout() {
      const vw = innerWidth, vh = innerHeight, wide = vw > 900
      const E = wide ? Math.min(vw * 0.34, 440, vh * 0.5) : Math.min(vw * 0.72, 400, vh * 0.36)
      const H = E * 0.675, C = E * 0.9, CH = C * 1.42
      const cx = wide ? vw * 0.73 : vw / 2, centerY = vh * (wide ? 0.62 : 0.77)
      Object.assign(R.stage.style, { width: E + 'px', height: H + 'px', left: cx - E / 2 + 'px', top: centerY - H / 2 + 'px' })
      const top0 = H * 0.07; R.card.style.top = top0 + 'px'
      const stageTop = centerY - H / 2
      const f = Math.min((vh * 0.8) / CH, (wide ? vw * 0.4 : vw * 0.92) / C, 1.35)
      G = { vh, y3: H * 0.72 - (top0 + CH), yF: vh * 0.5 - stageTop - (top0 + CH / 2), f }
      update()
    }
    function update() {
      const max = document.documentElement.scrollHeight - innerHeight
      const p = reduce ? 1 : clamp(scrollY / Math.max(1, Math.min(max, innerHeight * 3)), 0, 1)
      const a = ease(seg(p, 0.05, 0.25)), b = ease(seg(p, 0.27, 0.6)), c = ease(seg(p, 0.62, 0.95))
      R.seal.style.opacity = 1 - seg(p, 0.03, 0.1)
      R.seal.style.transform = `translate(-50%,-50%) scale(${1 + seg(p, 0.03, 0.1) * 0.3})`
      R.flaprot.style.transform = `rotateX(${a * 180}deg)`
      R.flap.style.zIndex = a > 0.5 ? 1 : 4
      const d = c * G.vh * 0.8, op = 1 - seg(p, 0.7, 0.95)
      eps.forEach((el) => { el.style.transform = `translate3d(0,${d.toFixed(1)}px,0)`; el.style.opacity = op })
      R.clip.style.clipPath = `inset(-400% -80% ${(6 - d).toFixed(1)}px -80%)`
      const y = lerp(0, G.y3, b) + (G.yF - G.y3) * c, s = lerp(1, G.f, c)
      R.card.style.transform = `translate3d(0,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update() }) } }
    let lw = innerWidth, lh = innerHeight
    const onResize = () => { if (innerWidth !== lw || Math.abs(innerHeight - lh) > 140) { lw = innerWidth; lh = innerHeight; layout() } }
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize)
    layout(); document.fonts?.ready.then(layout)
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onResize) }
  }, [])
  const initial = (event.contenu?.nom || '?').charAt(0).toUpperCase()
  return (
    <div className="backdrop-env inv" style={{ ...themeVars(t), background: 'transparent', minHeight: 0 }} aria-hidden="true">
      <div className="stage" ref={r.stage} style={{ marginLeft: 0, cursor: 'default' }}>
        <div className="env-back ep" style={{ background: t.env }}><div className="liner" style={{ background: t.liner }} /></div>
        <div className="flap ep" ref={r.flap}><div className="flap-rot" ref={r.flaprot}>
          <svg className="face out" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 0H400L212 96Q200 102 188 96Z" fill={t.env} stroke={t.envLine} strokeWidth="1.2" /></svg>
          <svg className="face in" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 0H400L212 96Q200 102 188 96Z" fill={t.liner} /></svg>
        </div></div>
        <svg className="env-front ep" viewBox="0 0 400 270" preserveAspectRatio="none">
          <path d="M0 0L196 150Q200 153 204 150L400 0V264Q400 270 394 270H6Q0 270 0 264Z" fill={t.envFront} />
          <path d="M0 270L178 136M400 270L222 136" stroke={t.envLine} strokeWidth="1.3" fill="none" />
        </svg>
        <div className="seal" ref={r.seal} style={{ background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${t.seal} 75%, white), ${t.seal} 60%)`, color: t.sealInk }}><span style={{ fontFamily: t.script, fontSize: 'clamp(30px,4vw,48px)' }}>{initial}</span></div>
        <div className="card-clip" ref={r.clip}><div className="icard" ref={r.card}><InvitationCard event={event} /></div></div>
      </div>
    </div>
  )
}
