import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { rpc } from '../lib/supabase'
import { themeOf, themeVars } from '../lib/themes'
import { longDate, mapsLink, shortDate } from '../lib/util'
import { createMusic } from '../lib/music'
import InvitationCard from '../components/InvitationCard'
import '../invitation.css'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1)
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const lerp = (a, b, t) => a + (b - a) * t

export default function Invitation() {
  const { slug } = useParams()
  const [ev, setEv] = useState(undefined)
  useEffect(() => { rpc('mjf_event_public', { p_slug: slug }).then((d) => setEv(d || null)).catch(() => setEv(null)) }, [slug])
  useEffect(() => { if (ev) document.title = (ev.contenu?.nom || 'Invitation') + ' · Mon Jour de Fête' }, [ev])

  if (ev === undefined) return <div className="spinner" />
  if (ev === null) return <div className="auth"><h1>Invitation introuvable</h1><p className="muted">Le lien est peut-être incomplet, ou l’invitation n’est pas encore publiée.</p></div>
  return <InvitationView ev={ev} />
}

export function InvitationView({ ev }) {
  const t = themeOf(ev.theme)
  const c = ev.contenu || {}
  const o = ev.options || {}
  const refs = { scene: useRef(), stage: useRef(), flap: useRef(), flaprot: useRef(), seal: useRef(), clip: useRef(), card: useRef(), intro: useRef(), hint: useRef(), hintTxt: useRef() }
  const [hintOn, setHintOn] = useState(true)
  const [musicOn, setMusicOn] = useState(false)
  const music = useRef(null)
  const deadlinePassed = ev.rsvp_deadline && new Date(ev.rsvp_deadline + 'T23:59:59') < new Date()

  // ---------- animation de l'enveloppe ----------
  useEffect(() => {
    const R = Object.fromEntries(Object.entries(refs).map(([k, r]) => [k, r.current]))
    const eps = [...R.stage.querySelectorAll('.ep')]
    let G = {}, ticking = false
    function layout() {
      const vw = innerWidth, vh = innerHeight
      const E = Math.min(vw * 0.86, 420, vh * 0.48), H = E * 0.675, C = E * 0.9, CH = C * 1.42, centerY = vh * 0.6
      Object.assign(R.stage.style, { width: E + 'px', height: H + 'px', marginLeft: -E / 2 + 'px', top: centerY - H / 2 + 'px' })
      R.stage.style.setProperty('--sealsize', E * 0.19 + 'px')
      const top0 = H * 0.07; R.card.style.top = top0 + 'px'
      const stageTop = centerY - H / 2
      G = { vh, H, y3: H * 0.72 - (top0 + CH), yF: vh * 0.43 - stageTop - (top0 + CH / 2), f: Math.min((vh * 0.72) / CH, (vw * 0.94) / C, 1.5) }
      update()
    }
    function update() {
      if (!G.vh) return
      const r = R.scene.getBoundingClientRect()
      const p = clamp(-r.top / (r.height - G.vh), 0, 1)
      const a = ease(seg(p, 0.04, 0.22)), b = ease(seg(p, 0.24, 0.55)), c2 = ease(seg(p, 0.6, 0.9))
      R.intro.style.opacity = 1 - seg(p, 0, 0.12)
      R.intro.style.transform = `translateY(${-seg(p, 0, 0.12) * 20}px)`
      const ht = p > 0.03 ? 'Découvrez la suite' : 'Touchez l’enveloppe pour l’ouvrir'
      if (G.ht !== ht) { R.hintTxt.textContent = ht; G.ht = ht }
      R.seal.style.opacity = 1 - seg(p, 0.03, 0.1)
      R.seal.style.transform = `translate(-50%,-50%) scale(${1 + seg(p, 0.03, 0.1) * 0.3})`
      R.flaprot.style.transform = `rotateX(${a * 180}deg)`
      R.flap.style.zIndex = a > 0.5 ? 1 : 4
      const d = c2 * G.vh * 0.75, op = 1 - seg(p, 0.7, 0.9)
      if (d !== G.d || op !== G.op) { eps.forEach((el) => { el.style.transform = `translate3d(0,${d.toFixed(1)}px,0)`; el.style.opacity = op }); G.d = d; G.op = op }
      const cp = `inset(-400% -80% ${(6 - d).toFixed(1)}px -80%)`; if (cp !== G.cp) { R.clip.style.clipPath = cp; G.cp = cp }
      const y = lerp(0, G.y3, b) + (G.yF - G.y3) * c2, s = lerp(1, G.f, c2)
      R.card.style.transform = `translate3d(0,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`
      const on = p < 0.999; if (on !== G.on) { G.on = on; setHintOn(on) }
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update() }) } }
    let lw = innerWidth, lh = innerHeight
    const onResize = () => { if (innerWidth !== lw || Math.abs(innerHeight - lh) > 140) { lw = innerWidth; lh = innerHeight; layout() } }
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize)
    layout(); document.fonts?.ready.then(layout)
    // apparitions
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target) } }), { threshold: 0.12 })
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); io.disconnect() }
  }, [])

  // ---------- musique (option) ----------
  useEffect(() => {
    if (!o.musique) return
    const m = createMusic(t.music); music.current = m
    let muted = false
    const EVS = ['pointerdown', 'touchend', 'click', 'keydown']
    const first = () => { if (muted) return; m.start(); setMusicOn(true); setTimeout(() => { if (m.playing) EVS.forEach((e) => removeEventListener(e, first, true)) }, 50) }
    EVS.forEach((e) => addEventListener(e, first, { capture: true, passive: true }))
    try { m.start(); setMusicOn(true) } catch (_) {}
    const vis = () => (document.hidden ? m.suspend() : m.resume())
    document.addEventListener('visibilitychange', vis)
    music.mute = (v) => { muted = v }
    return () => { EVS.forEach((e) => removeEventListener(e, first, true)); document.removeEventListener('visibilitychange', vis); m.destroy() }
  }, [o.musique, t.music])

  const toggleMusic = (e) => {
    e.stopPropagation(); const m = music.current; if (!m) return
    if (musicOn && m.playing) { m.stop(); music.mute?.(true); setMusicOn(false) } else { music.mute?.(false); m.start(); setMusicOn(true) }
  }
  const stops = () => {
    const sc = refs.scene.current, len = sc.offsetHeight - innerHeight
    const secs = [...document.querySelectorAll('.blk')].map((s) => s.offsetTop - 10)
    return [sc.offsetTop + len * 0.58, sc.offsetTop + len, ...secs, document.documentElement.scrollHeight - innerHeight]
  }
  const goNext = () => { const y = scrollY + 4; const tt = stops().find((v) => v > y); if (tt !== undefined) scrollTo({ top: tt, behavior: 'smooth' }) }
  const hintClick = (e) => { e.stopPropagation(); const st = stops(); scrollTo({ top: scrollY < st[0] * 0.06 ? st[0] : (st[2] ?? st[1]), behavior: 'smooth' }) }
  const stageClick = () => { const st = stops(); if (scrollY < st[0] * 0.06) scrollTo({ top: st[0], behavior: 'smooth' }) }

  const initial = (c.nom || '?').trim().charAt(0).toUpperCase()
  const prog = (c.programme || []).filter((x) => x.titre || x.heure)

  return (
    <div className="inv" style={themeVars(t)}>
      {ev.published === false && <div className="preview-banner">Aperçu · cette invitation n’est pas encore publiée</div>}
      {ev.demo && <div className="preview-banner">Exemple d’invitation · <a href="/connexion">créez la vôtre gratuitement</a></div>}
      <div className="scene" ref={refs.scene}>
        <div className="sticky">
          <div className="intro" ref={refs.intro}>
            <div className="caps">Une invitation pour vous</div>
            <div className="script">{c.intro || 'un grand jour se prépare…'}</div>
          </div>
          <div className="stage" ref={refs.stage} onClick={stageClick}>
            <div className="env-back ep" style={{ background: t.env }}><div className="liner" style={{ background: t.liner }} /></div>
            <div className="flap ep" ref={refs.flap}><div className="flap-rot" ref={refs.flaprot}>
              <svg className="face out" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 0H400L212 96Q200 102 188 96Z" fill={t.env} stroke={t.envLine} strokeWidth="1.2" /></svg>
              <svg className="face in" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 0H400L212 96Q200 102 188 96Z" fill={t.liner} /></svg>
            </div></div>
            <svg className="env-front ep" viewBox="0 0 400 270" preserveAspectRatio="none">
              <path d="M0 0L196 150Q200 153 204 150L400 0V264Q400 270 394 270H6Q0 270 0 264Z" fill={t.envFront} />
              <path d="M0 270L178 136M400 270L222 136" stroke={t.envLine} strokeWidth="1.3" fill="none" />
            </svg>
            <div className="seal" ref={refs.seal} style={{ background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${t.seal} 75%, white), ${t.seal} 60%)`, color: t.sealInk }}><span style={{ fontFamily: t.script }}>{initial}</span></div>
            <div className="card-clip" ref={refs.clip}>
              <div className="icard" ref={refs.card}><InvitationCard event={ev} /></div>
            </div>
          </div>
          <button className="hint" ref={refs.hint} onClick={hintClick} style={{ opacity: hintOn ? 1 : 0 }}>
            <span ref={refs.hintTxt}>Touchez l’enveloppe pour l’ouvrir</span>
            <i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg></i>
          </button>
        </div>
      </div>

      {(prog.length > 0 || c.message) && <section className="blk">
        <div className="reveal">
          <div className="eyebrow">{longDate(ev.date_event)}</div>
          <h2>{prog.length ? 'Le programme' : 'Le mot'}</h2>
          <div className="rule">✦</div>
        </div>
        {c.message && <p className="reveal" style={{ textAlign: 'center', marginBottom: 26, whiteSpace: 'pre-line' }}>{c.message}</p>}
        {prog.map((s, i) => <div key={i} className="pstep reveal">
          {s.heure && <div className="time">{s.heure}</div>}
          <h3>{s.titre}</h3>
          {s.lieu && <div className="addr">{s.lieu}</div>}
          {s.adresse && <div className="addr" style={{ marginTop: 2 }}>{s.adresse}</div>}
          {(s.adresse || s.lieu) && <a className="btn-line" href={mapsLink([s.lieu, s.adresse].filter(Boolean).join(', '))} target="_blank" rel="noopener">◎ Itinéraire</a>}
        </div>)}
      </section>}

      {c.infos && <section className="blk" style={{ paddingTop: 30 }}>
        <div className="reveal"><div className="eyebrow">Bon à savoir</div><h2>Infos pratiques</h2><div className="rule">✦</div></div>
        <div className="infos reveal">{c.infos}</div>
      </section>}

      {o.rsvp !== false && <section className="blk" style={{ paddingTop: 30 }}>
        <div className="reveal">
          <div className="eyebrow">Répondez s’il vous plaît</div>
          <h2>Serez-vous là&nbsp;?</h2>
          <div className="rule">✦</div>
          {ev.rsvp_deadline && <p className="caps" style={{ textAlign: 'center', marginBottom: 22 }}>Merci de répondre avant le {shortDate(ev.rsvp_deadline)}</p>}
        </div>
        {deadlinePassed ? <div className="form-card reveal" style={{ textAlign: 'center' }}>La date limite de réponse est passée. Contactez directement les organisateurs.</div>
          : <Rsvp ev={ev} />}
      </section>}

      <footer className="ifooter">
        {c.signature && <div className="script" style={{ fontSize: 42 }}>À très bientôt</div>}
        {c.signature && <div className="caps" style={{ marginTop: 4 }}>{c.signature}</div>}
        {!ev.premium && <div><a className="credit" href="/" target="_blank" rel="noopener">Créé avec Mon Jour de Fête ✦ créez la vôtre</a></div>}
      </footer>

      <button className={'fab next' + (hintOn ? ' hide' : '')} onClick={goNext} aria-label="Suite"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg></button>
      {o.musique && <button className={'fab music' + (musicOn ? ' on' : '')} onClick={toggleMusic} aria-label="Musique">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" /><g className="bars"><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5" /><path d="M19 7a7 7 0 0 1 0 10" /></g><g className="mute"><path d="M17 9l4 6M21 9l-4 6" /></g></svg>
      </button>}
    </div>
  )
}

function Rsvp({ ev }) {
  const o = ev.options || {}
  const [nom, setNom] = useState('')
  const [presence, setPresence] = useState(null)
  const [pers, setPers] = useState(1)
  const [kids, setKids] = useState(0)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null)
  const showPers = o.rsvp_personnes !== false, showKids = o.rsvp_enfants !== false, showMsg = o.rsvp_message !== false
  async function send(e) {
    e.preventDefault(); setErr('')
    if (!nom.trim()) return setErr('Merci d’indiquer votre nom.')
    if (presence === null) return setErr('Merci d’indiquer si vous serez présent.')
    setBusy(true)
    if (ev.demo) { setDone({ presence, pers, kids }); setBusy(false); return }
    try {
      await rpc('mjf_rsvp_envoyer', { p_slug: ev.slug, p_nom: nom.trim(), p_presence: presence, p_personnes: showPers ? pers : 1, p_enfants: showKids ? kids : 0, p_message: showMsg ? msg : null })
      setDone({ presence, pers, kids })
    } catch (_) { setErr('Oups, l’envoi n’a pas fonctionné. Vérifiez votre connexion et réessayez.') }
    setBusy(false)
  }
  if (done) return <div className="form-card" style={{ textAlign: 'center' }}>
    <div className="script" style={{ fontSize: 56 }}>Merci !</div>
    <p style={{ marginTop: 8 }}>{done.presence ? `Votre réponse est bien enregistrée${showPers ? ` pour ${done.pers} personne${done.pers > 1 ? 's' : ''}` : ''}${done.kids ? `, dont ${done.kids} enfant${done.kids > 1 ? 's' : ''}` : ''}. À très bientôt !` : 'Votre réponse est bien enregistrée. Vous nous manquerez !'}</p>
  </div>
  return <form className="form-card reveal" onSubmit={send} noValidate>
    <div className="ifield"><label className="lab" htmlFor="nom">Vos nom et prénom</label>
      <input id="nom" type="text" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="ex. Famille Martin" maxLength={120} autoComplete="name" /></div>
    {showPers && <div className="ifield"><span className="lab">Nombre de personnes</span>
      <div className="istepper"><button type="button" onClick={() => { const v = Math.max(1, pers - 1); setPers(v); setKids(Math.min(kids, v)) }}>−</button><output>{pers}</output><button type="button" onClick={() => setPers(Math.min(30, pers + 1))}>+</button></div></div>}
    {showKids && <div className="ifield"><span className="lab">{showPers ? 'Dont enfants de moins de 12 ans' : 'Enfants de moins de 12 ans'}</span>
      <div className="istepper"><button type="button" onClick={() => setKids(Math.max(0, kids - 1))}>−</button><output>{kids}</output><button type="button" onClick={() => setKids(Math.min(showPers ? pers : 20, kids + 1))}>+</button></div></div>}
    <div className="ifield"><span className="lab">Votre réponse</span>
      <label className="choice"><input type="radio" name="p" checked={presence === true} onChange={() => setPresence(true)} /><span>Avec joie, nous serons là</span></label>
      <label className="choice"><input type="radio" name="p" checked={presence === false} onChange={() => setPresence(false)} /><span>Malheureusement, nous ne pourrons pas venir</span></label></div>
    {showMsg && <div className="ifield"><span className="lab">Un petit mot (facultatif)</span>
      <textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={1000} placeholder="Allergies, message…" /></div>}
    <button className="isubmit" disabled={busy}>{busy ? 'Envoi…' : 'Envoyer ma réponse'}</button>
    <div className="ierr">{err}</div>
    <p className="iprivacy">Votre réponse n’est transmise qu’aux organisateurs. <a href="/confidentialite" target="_blank" rel="noopener">Confidentialité</a></p>
  </form>
}
