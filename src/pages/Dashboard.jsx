import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { THEMES, themeOf } from '../lib/themes'
import { TYPES, slugify, randomId, shortDate } from '../lib/util'
import { TopBar } from '../lib/auth'

export default function Dashboard() {
  const [events, setEvents] = useState(null), [creating, setCreating] = useState(false)
  useEffect(() => {
    supabase.from('mjf_events').select('id,slug,type,titre,theme,date_event,published,contenu,mjf_rsvp(count)').order('created_at', { ascending: false })
      .then(({ data }) => setEvents(data || []))
  }, [])
  return <>
    <TopBar />
    <div className="container">
      <div className="page-head"><div><div className="muted" style={{ fontSize: 13 }}>Votre espace</div><h1>Mes événements</h1></div>
        <button className="btn accent" onClick={() => setCreating(true)}>+ Nouvel événement</button></div>
      {creating && <NewEvent onClose={() => setCreating(false)} />}
      {!events ? <div className="spinner" /> : !events.length && !creating ? <div className="card empty">
        <div style={{ fontSize: 40 }}>🎈</div><p style={{ margin: '8px 0 16px' }}>Créez votre première invitation en quelques minutes.</p>
        <button className="btn accent" onClick={() => setCreating(true)}>Créer un événement</button></div>
        : <div className="events">{events.map((e) => { const t = themeOf(e.theme); return <Link key={e.id} to={`/app/e/${e.id}`} className="card event-card">
          <div className="swatch" style={{ background: `linear-gradient(135deg, ${t.env}, ${t.liner})` }}><b>{TYPES[e.type]?.emoji || '🎉'}</b></div>
          <div className="body">
            <h3>{e.contenu?.nom || e.titre || 'Sans titre'}</h3>
            <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>{TYPES[e.type]?.label || 'Événement'}{e.date_event ? ' · ' + shortDate(e.date_event) : ''}</div>
            <div className="row" style={{ marginTop: 10, gap: 6 }}>
              <span className={'badge ' + (e.published ? 'green' : 'grey')}>{e.published ? 'Publiée' : 'Brouillon'}</span>
              <span className="badge grey">{e.mjf_rsvp?.[0]?.count || 0} réponse{(e.mjf_rsvp?.[0]?.count || 0) > 1 ? 's' : ''}</span>
            </div>
          </div>
        </Link> })}</div>}
    </div>
  </>
}

function NewEvent({ onClose }) {
  const nav = useNavigate()
  const [type, setType] = useState('mariage'), [nom, setNom] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  async function create() {
    setErr(''); if (!nom.trim()) return setErr('Indiquez un nom.')
    setBusy(true)
    const T = TYPES[type]
    const contenu = { surtitre: T.surtitre, nom: nom.trim(), soustitre: T.soustitre, phrase: 'Nous comptons sur vous !', signature: nom.trim(), programme: [{ heure: '', titre: type === 'mariage' ? 'Cérémonie' : type === 'bapteme' ? 'Cérémonie religieuse' : 'Accueil des invités', lieu: '', adresse: '' }, { heure: '', titre: 'Réception', lieu: '', adresse: '' }] }
    const theme = type === 'anniversaire' || type === 'fete' ? 'confettis' : 'champetre'
    const options = { rsvp: true, rsvp_personnes: true, rsvp_enfants: true, rsvp_message: true, musique: false, jeu_quiz: true, jeu_livredor: true, jeu_photos: false }
    for (let i = 0; i < 4; i++) {
      const { data, error } = await supabase.from('mjf_events').insert({ type, titre: nom.trim(), slug: `${slugify(nom)}-${randomId(4)}`, theme, contenu, options }).select('id').single()
      if (!error) return nav(`/app/e/${data.id}`)
      if (error.code !== '23505') { setErr('Création impossible : ' + error.message); break }
    }
    setBusy(false)
  }
  return <div className="card" style={{ marginBottom: 18 }}>
    <div className="section-title">Nouvel événement</div>
    <label className="label">Type d’événement</label>
    <div className="types" style={{ marginBottom: 16 }}>{Object.entries(TYPES).map(([k, v]) => <button key={k} className={'type-btn' + (type === k ? ' sel' : '')} onClick={() => setType(k)}><b>{v.emoji}</b>{v.label}</button>)}</div>
    <div className="field"><label className="label">{type === 'mariage' ? 'Les prénoms des mariés' : 'Le prénom (ou le nom de la fête)'}</label>
      <input className="input" value={nom} onChange={(e) => setNom(e.target.value)} placeholder={TYPES[type].nomEx} maxLength={60} onKeyDown={(e) => e.key === 'Enter' && create()} /></div>
    {err && <p style={{ color: 'var(--app-danger)', marginBottom: 10 }}>{err}</p>}
    <div className="row"><button className="btn accent" disabled={busy} onClick={create}>{busy ? 'Création…' : 'Créer et personnaliser'}</button><button className="btn ghost" onClick={onClose}>Annuler</button></div>
  </div>
}
