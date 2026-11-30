import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { rpc, supabase, photoUrl } from '../lib/supabase'
import { themeOf, themeVars } from '../lib/themes'
import { compressImage, fmtDuree, randomId } from '../lib/util'
import '../invitation.css'

export default function JourJ() {
  const { slug } = useParams()
  const [ev, setEv] = useState(undefined)
  const [tab, setTab] = useState(null)
  useEffect(() => { rpc('mjf_event_public', { p_slug: slug }).then((d) => setEv(d || null)).catch(() => setEv(null)) }, [slug])
  if (ev === undefined) return <div className="spinner" />
  if (ev === null) return <div className="auth"><h1>Page introuvable</h1></div>
  const t = themeOf(ev.theme), o = ev.options || {}, c = ev.contenu || {}
  const tabs = [
    o.jeu_quiz !== false && ev.quiz_count > 0 && ['quiz', 'Quiz'],
    o.jeu_livredor !== false && ['livre', 'Livre d’or'],
    o.jeu_photos && ['photos', 'Photos'],
  ].filter(Boolean)
  const cur = tab || tabs[0]?.[0]
  return (
    <div className="jj" style={themeVars(t)}>
      <div className="wrap">
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <div className="caps" style={{ fontFamily: t.caps, letterSpacing: '.24em', textTransform: 'uppercase', fontSize: 12, color: t.soft }}>Bienvenue</div>
          <div style={{ fontFamily: t.script, fontSize: 56, lineHeight: 1.05 }}>{c.nom || ev.titre}</div>
        </div>
        {tabs.length > 1 && <div className="jj-tabs">{tabs.map(([k, l]) => <button key={k} className={cur === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>}
        {!tabs.length && <p style={{ textAlign: 'center', marginTop: 30 }}>Les jeux ne sont pas encore ouverts.</p>}
        {cur === 'quiz' && <Quiz ev={ev} />}
        {cur === 'livre' && <Livre ev={ev} />}
        {cur === 'photos' && <Photos ev={ev} />}
      </div>
    </div>
  )
}

function Quiz({ ev }) {
  const key = 'mjf-quiz-' + ev.slug
  const [Q, setQ] = useState(null)
  const [nom, setNom] = useState('')
  const [step, setStep] = useState('home')
  const [idx, setIdx] = useState(0)
  const [ans, setAns] = useState([])
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const t0 = useRef(0), busy = useRef(false)
  useEffect(() => {
    rpc('mjf_quiz_public', { p_slug: ev.slug }).then(setQ)
    try { const prev = JSON.parse(localStorage.getItem(key) || 'null'); if (prev) { setNom(prev.nom); setAns(prev.ans); setRes(prev.res); setStep('res') } } catch (_) {}
  }, [ev.slug])
  if (!Q) return <div className="spinner" />
  const start = () => { if (!nom.trim()) return setErr('Indiquez votre prénom pour participer.'); setAns(Array(Q.length).fill(null)); setIdx(0); t0.current = Date.now(); setStep('q') }
  const pick = (i) => {
    if (busy.current) return; busy.current = true
    const a = [...ans]; a[idx] = i; setAns(a)
    setTimeout(async () => {
      busy.current = false
      if (idx < Q.length - 1) return setIdx(idx + 1)
      setStep('wait')
      try {
        const r = await rpc('mjf_quiz_envoyer', { p_slug: ev.slug, p_nom: nom.trim(), p_reponses: a, p_duree_ms: Date.now() - t0.current })
        r.duree = Date.now() - t0.current; setRes(r); setStep('res')
        try { localStorage.setItem(key, JSON.stringify({ nom: nom.trim(), ans: a, res: r })) } catch (_) {}
      } catch (_) { setStep('q'); alert('L’envoi n’a pas fonctionné. Vérifiez votre connexion et touchez à nouveau votre réponse.') }
    }, 350)
  }
  if (step === 'home') return <div style={{ textAlign: 'center' }}>
    <p style={{ fontSize: 19 }}>{Q.length} questions · le meilleur score gagne, les plus rapides départagent les ex aequo&nbsp;!</p>
    <div className="ifield" style={{ marginTop: 24 }}><span className="lab">Votre prénom et nom</span>
      <input type="text" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={80} placeholder="ex. Tatie Brigitte" onKeyDown={(e) => e.key === 'Enter' && start()} /></div>
    <button className="isubmit" onClick={start}>C’est parti !</button>
    <div className="ierr">{err}</div>
  </div>
  if (step === 'wait') return <div className="spinner" />
  if (step === 'q') { const [q, o] = [Q[idx].q, Q[idx].o]; return <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <button onClick={() => idx > 0 && setIdx(idx - 1)} style={{ visibility: idx ? 'visible' : 'hidden', background: 'none', border: 0, color: 'var(--soft)', fontFamily: 'var(--caps)', fontSize: 12, letterSpacing: '.14em' }}>‹ PRÉCÉDENTE</button>
      <span style={{ fontFamily: 'var(--caps)', fontSize: 12, letterSpacing: '.2em', color: 'var(--soft)' }}>{idx + 1} / {Q.length}</span>
    </div>
    <div className="qbar"><i style={{ width: (idx / Q.length) * 100 + '%' }} /></div>
    <div className="qtext">{q}</div>
    {o.map((x, i) => <button key={idx + '-' + i} className={'opt' + (ans[idx] === i ? ' sel' : '')} onClick={() => pick(i)}><b>{'ABCD'[i]}</b><span>{x}</span></button>)}
  </div> }
  const s = res.score, tot = res.total
  return <div>
    <div style={{ textAlign: 'center', fontFamily: 'var(--caps)', fontSize: 12, letterSpacing: '.2em', color: 'var(--soft)', textTransform: 'uppercase' }}>{nom}</div>
    <div className="score">{s}<small> / {tot}</small></div>
    <p style={{ textAlign: 'center', fontSize: 20, marginTop: 8 }}>{s === tot ? 'Sans faute, bravo !' : s >= tot * 0.75 ? 'Excellent score !' : s >= tot / 2 ? 'Pas mal du tout !' : 'Il va falloir mieux réviser !'}</p>
    <p style={{ textAlign: 'center', color: 'var(--soft)', marginTop: 6 }}>{res.rang === 1 ? '1er' : res.rang + 'e'} pour l’instant{res.duree ? ' · ' + fmtDuree(res.duree) : ''}</p>
    <div style={{ marginTop: 24 }}>{Q.map((x, i) => { const ok = ans[i] === res.bonnes[i]; return <div key={i} className={'rq' + (ok ? '' : ' ko')}><b>{i + 1}. {x.q}</b><div className="a">{!ok && <span className="no">{x.o[ans[i]] ?? '—'}</span>}<span className="ok">✓ {x.o[res.bonnes[i]]}</span></div></div> })}</div>
  </div>
}

function Livre({ ev }) {
  const [list, setList] = useState(null)
  const [nom, setNom] = useState(''), [msg, setMsg] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const load = () => rpc('mjf_livredor_lire', { p_slug: ev.slug }).then(setList)
  useEffect(() => { load() }, [])
  async function send(e) {
    e.preventDefault(); setErr('')
    if (!nom.trim() || !msg.trim()) return setErr('Indiquez votre nom et votre message.')
    setBusy(true)
    try { await rpc('mjf_livredor_ecrire', { p_slug: ev.slug, p_nom: nom.trim(), p_message: msg.trim() }); setMsg(''); await load() } catch (_) { setErr('L’envoi n’a pas fonctionné.') }
    setBusy(false)
  }
  return <div>
    <form className="form-card" onSubmit={send} style={{ marginBottom: 22 }}>
      <div className="ifield"><span className="lab">Votre nom</span><input type="text" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={80} /></div>
      <div className="ifield"><span className="lab">Votre message</span><textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={1000} placeholder="Un souvenir, un vœu, un mot doux…" /></div>
      <button className="isubmit" disabled={busy}>{busy ? 'Envoi…' : 'Signer le livre d’or'}</button>
      <div className="ierr">{err}</div>
    </form>
    {!list ? <div className="spinner" /> : list.map((m, i) => <div key={i} className="gb-msg"><p>{m.message}</p><div className="by">{m.nom}</div></div>)}
  </div>
}

function Photos({ ev }) {
  const [list, setList] = useState(null), [busy, setBusy] = useState(0), [nom, setNom] = useState(localStorage.getItem('mjf-nom') || ''), [err, setErr] = useState('')
  const load = () => rpc('mjf_photos_lire', { p_slug: ev.slug }).then(setList)
  useEffect(() => { load(); const i = setInterval(load, 20000); return () => clearInterval(i) }, [])
  async function upload(files) {
    setErr(''); localStorage.setItem('mjf-nom', nom)
    for (const f of files) {
      setBusy((b) => b + 1)
      try {
        const blob = await compressImage(f)
        const path = `guests/${ev.id}/${Date.now()}-${randomId(6)}.jpg`
        const { error } = await supabase.storage.from('mjf-photos').upload(path, blob, { contentType: 'image/jpeg' })
        if (error) throw error
        await rpc('mjf_photo_ajouter', { p_slug: ev.slug, p_nom: nom, p_path: path })
      } catch (_) { setErr('Une photo n’a pas pu être envoyée.') }
      setBusy((b) => b - 1)
    }
    load()
  }
  return <div>
    <div className="ifield"><span className="lab">Votre prénom (facultatif)</span><input type="text" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={80} /></div>
    <label className="upload">
      <span style={{ fontSize: 34 }}>📷</span>
      <span>{busy ? `Envoi de ${busy} photo${busy > 1 ? 's' : ''}…` : 'Ajouter mes photos'}</span>
      <input type="file" accept="image/*" multiple hidden onChange={(e) => { upload([...e.target.files]); e.target.value = '' }} />
    </label>
    <div className="ierr">{err}</div>
    {!list ? <div className="spinner" /> : <div className="pgrid">{list.map((p) => <a key={p.path} href={photoUrl(p.path)} target="_blank" rel="noopener"><img src={photoUrl(p.path)} alt="" loading="lazy" /></a>)}</div>}
  </div>
}
