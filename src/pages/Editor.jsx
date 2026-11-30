import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { supabase, photoUrl } from '../lib/supabase'
import { THEMES, themeOf, themeVars } from '../lib/themes'
import { PREMIUM_FEATURES, FREE_QUIZ_MAX, canUse } from '../lib/plan'
import { TYPES, toLocalInput, fromLocalInput, guestStatus, guestKey, norm, fmtDuree, compressImage, randomId } from '../lib/util'
import { TopBar, useSession } from '../lib/auth'
import InvitationCard from '../components/InvitationCard'
import '../invitation.css'

const Premium = ({ f }) => <span className="badge" title={PREMIUM_FEATURES[f]}>★ Premium</span>
const Toggle = ({ checked, onChange }) => <label className="switch"><input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} /><span /></label>
let toastTimer
function useToast() { const [m, setM] = useState(''); return [m, (x) => { setM(x); clearTimeout(toastTimer); toastTimer = setTimeout(() => setM(''), 2200) }] }

export default function Editor() {
  const { id } = useParams()
  const [ev, setEv] = useState(null)
  const [tab, setTab] = useState('invitation')
  const [saveState, setSaveState] = useState('')
  const [toast, showToast] = useToast()
  const pending = useRef({}), timer = useRef(null)

  useEffect(() => { supabase.from('mjf_events').select('*').eq('id', id).single().then(({ data }) => setEv(data || false)) }, [id])

  // enregistrement automatique (regroupé)
  function patch(fields) {
    setEv((e) => ({ ...e, ...fields }))
    Object.assign(pending.current, fields)
    setSaveState('Modifications…')
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, 700)
  }
  async function flush() {
    const f = pending.current; pending.current = {}
    if (!Object.keys(f).length) return
    setSaveState('Enregistrement…')
    const { error } = await supabase.from('mjf_events').update(f).eq('id', id)
    setSaveState(error ? '⚠️ Non enregistré' : 'Enregistré ✓')
  }
  useEffect(() => () => { clearTimeout(timer.current); flush() }, [])
  const setC = (k, v) => patch({ contenu: { ...ev.contenu, [k]: v } })
  const setO = (k, v) => patch({ options: { ...ev.options, [k]: v } })

  if (ev === null) return <><TopBar /><div className="spinner" /></>
  if (ev === false) return <><TopBar /><div className="auth"><h1>Événement introuvable</h1><Link to="/app">Retour</Link></div></>
  const tabs = [['invitation', 'Invitation'], ['reponses', 'Réponses'], ['jourj', 'Jour J'], ['partager', 'Partager']]
  return <>
    <TopBar right={<span className="save-state">{saveState}</span>} />
    <div className="container">
      <div className="page-head" style={{ marginBottom: 8 }}>
        <div><Link to="/app" className="muted" style={{ fontSize: 13, textDecoration: 'none' }}>‹ Mes événements</Link>
          <h1>{ev.contenu?.nom || 'Sans titre'}</h1></div>
        <div className="row"><span className={'badge ' + (ev.published ? 'green' : 'grey')}>{ev.published ? 'Publiée' : 'Brouillon'}</span>
          <a className="btn ghost small" href={`/i/${ev.slug}`} target="_blank" rel="noopener">Voir ↗</a></div>
      </div>
      <div className="tabs">{tabs.map(([k, l]) => <button key={k} className={'tab' + (tab === k ? ' on' : '')} onClick={() => { flush(); setTab(k) }}>{l}</button>)}</div>
      {tab === 'invitation' && <TabInvitation ev={ev} patch={patch} setC={setC} setO={setO} showToast={showToast} />}
      {tab === 'reponses' && <TabReponses ev={ev} showToast={showToast} />}
      {tab === 'jourj' && <TabJourJ ev={ev} setO={setO} showToast={showToast} />}
      {tab === 'partager' && <TabPartager ev={ev} patch={patch} flush={flush} showToast={showToast} />}
      <div style={{ height: 60 }} />
    </div>
    {toast && <div className="toast">{toast}</div>}
  </>
}

/* ======================= INVITATION ======================= */
function TabInvitation({ ev, patch, setC, setO, showToast }) {
  const c = ev.contenu || {}, o = ev.options || {}, session = useSession()
  const [up, setUp] = useState(false)
  const prog = c.programme || []
  const setProg = (p) => setC('programme', p)
  async function uploadPhoto(file) {
    if (!file) return; setUp(true)
    try {
      const blob = await compressImage(file, 1000)
      const path = `owners/${session.user.id}/${ev.id}-${randomId(5)}.jpg`
      const { error } = await supabase.storage.from('mjf-photos').upload(path, blob, { contentType: 'image/jpeg' })
      if (error) throw error
      setC('photo', path)
    } catch (_) { showToast('La photo n’a pas pu être envoyée') }
    setUp(false)
  }
  return <div className="editor-grid">
    <div>
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="section-title">Thème</div>
        <div className="theme-pick">{Object.entries(THEMES).map(([k, t]) => <button key={k} className={'theme-opt' + (ev.theme === k ? ' sel' : '')} onClick={() => patch({ theme: k })}>
          <div className="sw" style={{ background: `linear-gradient(135deg, ${t.bg}, ${t.liner})`, color: t.ink, fontFamily: t.script }}>Aa</div>
          <div className="tx"><b>{t.nom}</b> {t.premium && <Premium f="theme" />}<div className="muted" style={{ fontSize: 12 }}>{t.desc}</div></div>
        </button>)}</div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="section-title">La carte</div>
        <div className="field"><label className="label">Type d’événement</label>
          <select className="select" value={ev.type} onChange={(e) => patch({ type: e.target.value })}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
        <div className="field"><label className="label">Phrase d’introduction (en haut de la carte)</label>
          <input className="input" value={c.surtitre || ''} onChange={(e) => setC('surtitre', e.target.value)} maxLength={90} /></div>
        <div className="field"><label className="label">Nom(s) en grand</label>
          <input className="input" value={c.nom || ''} onChange={(e) => { setC('nom', e.target.value); patch({ titre: e.target.value }) }} maxLength={60} /></div>
        <div className="field"><label className="label">Sous-titre (facultatif)</label>
          <input className="input" value={c.soustitre || ''} onChange={(e) => setC('soustitre', e.target.value)} maxLength={60} placeholder="ex. ses 30 ans" /></div>
        <div className="grid2">
          <div className="field"><label className="label">Date et heure</label>
            <input className="input" type="datetime-local" value={toLocalInput(ev.date_event)} onChange={(e) => patch({ date_event: fromLocalInput(e.target.value) })} /></div>
          <div className="field"><label className="label">Phrase de fin</label>
            <input className="input" value={c.phrase || ''} onChange={(e) => setC('phrase', e.target.value)} maxLength={50} /></div>
        </div>
        <div className="field"><label className="label">Lieu (une ou deux lignes)</label>
          <textarea className="textarea" style={{ minHeight: 60 }} value={c.lieu || ''} onChange={(e) => setC('lieu', e.target.value)} maxLength={140} placeholder={'Église Saint-Martin\nsuivi d’une réception au Domaine…'} /></div>
        <div className="field"><label className="label">Photo ronde (facultatif)</label>
          <div className="row wrap">
            {c.photo && <img src={photoUrl(c.photo)} alt="" style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }} />}
            <label className="btn ghost small">{up ? 'Envoi…' : c.photo ? 'Changer' : 'Ajouter une photo'}<input type="file" accept="image/*" hidden onChange={(e) => uploadPhoto(e.target.files[0])} /></label>
            {c.photo && <button className="btn danger small" onClick={() => setC('photo', null)}>Retirer</button>}
          </div></div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="section-title">Programme</div>
        {prog.map((s, i) => <div className="prog-item" key={i}>
          <input className="input ph" value={s.heure} onChange={(e) => setProg(prog.map((x, j) => j === i ? { ...x, heure: e.target.value } : x))} placeholder="15h00" maxLength={12} />
          <div style={{ display: 'grid', gap: 6 }}>
            <input className="input" value={s.titre} onChange={(e) => setProg(prog.map((x, j) => j === i ? { ...x, titre: e.target.value } : x))} placeholder="Cérémonie" maxLength={60} />
            <input className="input" value={s.lieu} onChange={(e) => setProg(prog.map((x, j) => j === i ? { ...x, lieu: e.target.value } : x))} placeholder="Lieu (ex. Mairie de Mallemort)" maxLength={80} />
            <input className="input" value={s.adresse} onChange={(e) => setProg(prog.map((x, j) => j === i ? { ...x, adresse: e.target.value } : x))} placeholder="Adresse (pour l’itinéraire)" maxLength={120} />
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            {i > 0 && <button className="btn ghost small" onClick={() => { const p = [...prog]; [p[i - 1], p[i]] = [p[i], p[i - 1]]; setProg(p) }} aria-label="Monter">↑</button>}
            <button className="btn danger small" onClick={() => setProg(prog.filter((_, j) => j !== i))} aria-label="Supprimer">✕</button>
          </div>
        </div>)}
        <button className="btn ghost small" onClick={() => setProg([...prog, { heure: '', titre: '', lieu: '', adresse: '' }])}>+ Ajouter une étape</button>
        <div className="field" style={{ marginTop: 16 }}><label className="label">Un petit mot (facultatif, affiché avant le programme)</label>
          <textarea className="textarea" value={c.message || ''} onChange={(e) => setC('message', e.target.value)} maxLength={1200} /></div>
        <div className="field"><label className="label">Infos pratiques (hébergement, dress code, liste de cadeaux…)</label>
          <textarea className="textarea" value={c.infos || ''} onChange={(e) => setC('infos', e.target.value)} maxLength={2000} /></div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="section-title">Réponses des invités</div>
        <div className="toggle-row"><span>Formulaire de réponse</span><Toggle checked={o.rsvp !== false} onChange={(v) => setO('rsvp', v)} /></div>
        {o.rsvp !== false && <>
          <div className="toggle-row"><span>Demander le nombre de personnes</span><Toggle checked={o.rsvp_personnes !== false} onChange={(v) => setO('rsvp_personnes', v)} /></div>
          <div className="toggle-row"><span>Demander le nombre d’enfants</span><Toggle checked={o.rsvp_enfants !== false} onChange={(v) => setO('rsvp_enfants', v)} /></div>
          <div className="toggle-row"><span>Champ « petit mot » (allergies…)</span><Toggle checked={o.rsvp_message !== false} onChange={(v) => setO('rsvp_message', v)} /></div>
          <div className="field" style={{ marginTop: 12 }}><label className="label">Date limite de réponse</label>
            <input className="input" type="date" value={ev.rsvp_deadline || ''} onChange={(e) => patch({ rsvp_deadline: e.target.value || null })} /></div>
        </>}
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="section-title">Ambiance</div>
        <div className="toggle-row"><span>Musique d’ambiance <Premium f="musique" /><div className="muted" style={{ fontSize: 12 }}>Démarre au premier toucher de l’invité</div></span><Toggle checked={o.musique} onChange={(v) => setO('musique', v)} /></div>
        <div className="field" style={{ marginTop: 12 }}><label className="label">Petite phrase au-dessus de l’enveloppe</label>
          <input className="input" value={c.intro || ''} onChange={(e) => setC('intro', e.target.value)} placeholder="un grand jour se prépare…" maxLength={50} /></div>
        <div className="field"><label className="label">Signature en bas de page</label>
          <input className="input" value={c.signature || ''} onChange={(e) => setC('signature', e.target.value)} maxLength={60} /></div>
      </div>
    </div>

    <div className="preview-col">
      <div className="card" style={{ padding: 14 }}>
        <div className="label" style={{ textAlign: 'center' }}>Aperçu de la carte</div>
        <div style={{ ...themeVars(themeOf(ev.theme)), background: themeOf(ev.theme).bg, borderRadius: 12, padding: 16 }}>
          <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1.42', containerType: 'inline-size' }}><InvitationCard event={ev} /></div>
        </div>
        <a className="btn accent block" style={{ marginTop: 12 }} href={`/i/${ev.slug}`} target="_blank" rel="noopener">Voir l’invitation animée ↗</a>
      </div>
    </div>
  </div>
}

/* ======================= RÉPONSES ======================= */
function TabReponses({ ev, showToast }) {
  const [rsvp, setRsvp] = useState(null), [inv, setInv] = useState([]), [nom, setNom] = useState(''), [grp, setGrp] = useState(''), [edit, setEdit] = useState(false)
  const load = async () => {
    const [a, b] = await Promise.all([
      supabase.from('mjf_rsvp').select('*').eq('event_id', ev.id).order('created_at', { ascending: false }),
      supabase.from('mjf_invites').select('*').eq('event_id', ev.id).order('ordre').order('created_at'),
    ])
    setRsvp(a.data || []); setInv(b.data || [])
  }
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t) }, [])
  if (!rsvp) return <div className="spinner" />
  const oui = rsvp.filter((r) => r.presence), non = rsvp.filter((r) => !r.presence)
  const groups = [...new Set(inv.map((i) => i.groupe))]
  const done = inv.filter((i) => guestStatus(i, rsvp)).length
  async function add(e) {
    e.preventDefault(); if (!nom.trim()) return
    const names = nom.split(/[,\n]/).map((x) => x.trim()).filter(Boolean)
    const { error } = await supabase.from('mjf_invites').insert(names.map((n, k) => ({ event_id: ev.id, nom: n, groupe: grp.trim() || 'Invités', ordre: inv.length + k })))
    if (error) return showToast('Ajout impossible'); setNom(''); load()
  }
  async function chip(i) {
    if (edit) { if (!confirm(`Retirer ${i.nom} ?`)) return; await supabase.from('mjf_invites').delete().eq('id', i.id); return load() }
    const cyc = [null, 'present', 'absent', 'aucune'], next = cyc[(cyc.indexOf(i.statut_manuel ?? null) + 1) % 4]
    setInv(inv.map((x) => x.id === i.id ? { ...x, statut_manuel: next } : x))
    await supabase.from('mjf_invites').update({ statut_manuel: next }).eq('id', i.id)
  }
  async function delRsvp(r) { if (!confirm(`Supprimer la réponse de ${r.nom} ?`)) return; await supabase.from('mjf_rsvp').delete().eq('id', r.id); load() }
  const exportCsv = () => {
    const blob = new Blob(['\ufeffNom;Présence;Personnes;Enfants;Message;Date\n' + rsvp.map((x) => `"${x.nom.replace(/"/g, '""')}";${x.presence ? 'Oui' : 'Non'};${x.personnes};${x.enfants};"${(x.message || '').replace(/"/g, '""')}";${new Date(x.created_at).toLocaleString('fr-FR')}`).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `reponses-${ev.slug}.csv`; a.click()
  }
  const keys = inv.map((i) => guestKey(i.nom))
  const hors = rsvp.filter((r) => !keys.some((k) => k && (' ' + norm(r.nom) + ' ').includes(' ' + k + ' ')))
  return <div>
    <div className="stats">
      <div className="card stat"><b>{oui.reduce((a, r) => a + r.personnes, 0)}</b><span>personnes</span></div>
      <div className="card stat"><b>{oui.length}</b><span>foyers présents</span></div>
      <div className="card stat"><b>{oui.reduce((a, r) => a + r.enfants, 0)}</b><span>enfants</span></div>
      <div className="card stat"><b>{non.length}</b><span>absents</span></div>
    </div>

    <div className="card" style={{ marginBottom: 14 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}><div className="section-title" style={{ margin: 0 }}>Liste des invités</div>{inv.length > 0 && <span className="muted" style={{ fontSize: 13 }}>{done}/{inv.length} ont répondu</span>}</div>
      <p className="muted" style={{ fontSize: 13, margin: '6px 0 14px' }}>Les noms passent en vert dès que leur prénom est reconnu dans une réponse. Touchez un nom pour le corriger (présent → absent → pas de réponse → automatique).</p>
      {groups.map((g) => <div key={g} style={{ marginBottom: 14 }}>
        <div className="label">{g} · {inv.filter((i) => i.groupe === g && guestStatus(i, rsvp)).length}/{inv.filter((i) => i.groupe === g).length}</div>
        <div className="chips">{inv.filter((i) => i.groupe === g).map((i) => { const st = guestStatus(i, rsvp); return <span key={i.id} className={`chip ${st || ''} ${i.statut_manuel ? 'manual' : ''}`} onClick={() => chip(i)}>{i.nom}{edit && <span className="x">×</span>}</span> })}</div>
      </div>)}
      {hors.length > 0 && inv.length > 0 && <div style={{ marginBottom: 14 }}><div className="label">Hors liste · {hors.length}</div><div className="chips">{hors.map((r) => <span key={r.id} className={'chip ' + (r.presence ? 'present' : 'absent')}>{r.nom}</span>)}</div></div>}
      <form onSubmit={add} className="grid2" style={{ alignItems: 'end' }}>
        <div><label className="label">Ajouter des invités (séparés par des virgules)</label><input className="input" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Marie, Paul, Tatie Rose" /></div>
        <div><label className="label">Groupe (famille, amis…)</label><input className="input" list="groupes" value={grp} onChange={(e) => setGrp(e.target.value)} placeholder="Invités" /><datalist id="groupes">{groups.map((g) => <option key={g} value={g} />)}</datalist></div>
        <div className="row"><button className="btn accent small">Ajouter</button>{inv.length > 0 && <button type="button" className="btn ghost small" onClick={() => setEdit(!edit)}>{edit ? 'Terminé' : 'Retirer des invités'}</button>}</div>
      </form>
    </div>

    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}><div className="section-title" style={{ margin: 0 }}>Toutes les réponses</div>
        {rsvp.length > 0 && <button className="btn ghost small" onClick={exportCsv}>Exporter</button>}</div>
      {!rsvp.length && <div className="empty">Aucune réponse pour le moment. Partagez votre invitation !</div>}
      {rsvp.map((r) => <div className="list-row" key={r.id}>
        <div><b>{r.nom}</b><div className="muted" style={{ fontSize: 13 }}>{new Date(r.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}{r.presence ? ` · ${r.personnes} pers.${r.enfants ? ` dont ${r.enfants} enfant${r.enfants > 1 ? 's' : ''}` : ''}` : ''}</div>
          {r.message && <div style={{ fontSize: 14, marginTop: 3 }}>« {r.message} »</div>}</div>
        <div className="row"><span className={'badge ' + (r.presence ? 'green' : 'grey')}>{r.presence ? 'Présent' : 'Absent'}</span><button className="btn danger small" onClick={() => delRsvp(r)} aria-label="Supprimer">✕</button></div>
      </div>)}
    </div>
  </div>
}

/* ======================= JOUR J ======================= */
function TabJourJ({ ev, setO, showToast }) {
  const o = ev.options || {}
  const [qs, setQs] = useState(null), [dirty, setDirty] = useState(false), [parties, setParties] = useState([]), [livre, setLivre] = useState([]), [photos, setPhotos] = useState([])
  const load = async () => {
    const [a, b, c2, d] = await Promise.all([
      supabase.from('mjf_quiz_questions').select('*').eq('event_id', ev.id).order('ordre'),
      supabase.from('mjf_quiz_parties').select('*').eq('event_id', ev.id).order('score', { ascending: false }).order('duree_ms'),
      supabase.from('mjf_livredor').select('*').eq('event_id', ev.id).order('created_at', { ascending: false }),
      supabase.from('mjf_photos').select('*').eq('event_id', ev.id).order('created_at', { ascending: false }),
    ])
    if (!dirty) setQs((a.data || []).map((q) => ({ question: q.question, options: [...q.options, '', '', '', ''].slice(0, 4), bonne: q.bonne })))
    setParties(b.data || []); setLivre(c2.data || []); setPhotos(d.data || [])
  }
  useEffect(() => { load() }, [])
  const upd = (i, f) => { setQs(qs.map((q, j) => j === i ? { ...q, ...f } : q)); setDirty(true) }
  async function saveQuiz() {
    const clean = qs.map((q) => { const opts = q.options.map((x) => x.trim()); const kept = opts.map((x, k) => [x, k]).filter(([x]) => x); return { question: q.question.trim(), options: kept.map(([x]) => x), bonne: Math.max(0, kept.findIndex(([, k]) => k === q.bonne)) } })
    if (clean.some((q) => !q.question || q.options.length < 2)) return showToast('Chaque question doit avoir un texte et au moins 2 réponses')
    if (!canUse(ev, 'quiz') && clean.length > FREE_QUIZ_MAX) return showToast(`Gratuit : ${FREE_QUIZ_MAX} questions maximum`)
    if (parties.length && !confirm('Des invités ont déjà joué : modifier le quiz peut fausser leurs scores. Continuer ?')) return
    const del = await supabase.from('mjf_quiz_questions').delete().eq('event_id', ev.id)
    if (del.error) return showToast('Enregistrement impossible')
    if (clean.length) { const ins = await supabase.from('mjf_quiz_questions').insert(clean.map((q, k) => ({ ...q, event_id: ev.id, ordre: k }))); if (ins.error) return showToast('Enregistrement impossible') }
    setDirty(false); showToast('Quiz enregistré ✓'); load()
  }
  async function delPhoto(p) { if (!confirm('Supprimer cette photo ?')) return; await supabase.storage.from('mjf-photos').remove([p.path]); await supabase.from('mjf_photos').delete().eq('id', p.id); load() }
  if (!qs) return <div className="spinner" />
  return <div>
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="section-title">Les jeux du jour J</div>
      <p className="muted" style={{ fontSize: 13, marginBottom: 6 }}>Vos invités scannent un QR code et arrivent sur une page avec les jeux activés ici.</p>
      <div className="toggle-row"><span>Quiz avec classement</span><Toggle checked={o.jeu_quiz !== false} onChange={(v) => setO('jeu_quiz', v)} /></div>
      <div className="toggle-row"><span>Livre d’or</span><Toggle checked={o.jeu_livredor !== false} onChange={(v) => setO('jeu_livredor', v)} /></div>
      <div className="toggle-row"><span>Mur photos partagé <Premium f="photos" /></span><Toggle checked={o.jeu_photos} onChange={(v) => setO('jeu_photos', v)} /></div>
      <div className="row wrap" style={{ marginTop: 14 }}>
        <a className="btn accent small" href={`/j/${ev.slug}`} target="_blank" rel="noopener">Page des jeux ↗</a>
        <a className="btn ghost small" href={`/j/${ev.slug}/ecran`} target="_blank" rel="noopener">Écran géant ↗ <Premium f="ecran" /></a>
        <a className="btn ghost small" href={`/imprimer/${ev.slug}`} target="_blank" rel="noopener">Carte QR à imprimer ↗</a>
      </div>
      {!ev.published && <p style={{ fontSize: 13, color: 'var(--app-danger)', marginTop: 10 }}>Publiez votre événement (onglet Partager) pour que les invités puissent jouer.</p>}
    </div>

    {o.jeu_quiz !== false && <div className="card" style={{ marginBottom: 14 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}><div className="section-title" style={{ margin: 0 }}>Le quiz</div><span className="muted" style={{ fontSize: 13 }}>{qs.length} question{qs.length > 1 ? 's' : ''}</span></div>
      <p className="muted" style={{ fontSize: 13, margin: '6px 0 14px' }}>Cochez la bonne réponse. Les réponses restent secrètes : les invités ne les voient qu’à la fin.</p>
      {qs.map((q, i) => <div className="q-edit" key={i}>
        <div className="row"><b style={{ minWidth: 22 }}>{i + 1}.</b><input className="input" value={q.question} onChange={(e) => upd(i, { question: e.target.value })} placeholder="Quelle est la date de naissance de… ?" maxLength={200} />
          <button className="btn danger small" onClick={() => { setQs(qs.filter((_, j) => j !== i)); setDirty(true) }} aria-label="Supprimer">✕</button></div>
        {q.options.map((x, k) => <div className="opt-row" key={k}><input type="radio" name={'b' + i} checked={q.bonne === k} onChange={() => upd(i, { bonne: k })} aria-label="Bonne réponse" />
          <input className="input" value={x} onChange={(e) => upd(i, { options: q.options.map((y, m) => m === k ? e.target.value : y) })} placeholder={k < 2 ? `Réponse ${'ABCD'[k]}` : `Réponse ${'ABCD'[k]} (facultatif)`} maxLength={80} /></div>)}
      </div>)}
      <div className="row wrap">
        <button className="btn ghost small" onClick={() => { setQs([...qs, { question: '', options: ['', '', '', ''], bonne: 0 }]); setDirty(true) }}>+ Ajouter une question</button>
        <button className="btn accent small" disabled={!dirty} onClick={saveQuiz}>Enregistrer le quiz</button>
        {!canUse(ev, 'quiz') || qs.length > FREE_QUIZ_MAX ? <Premium f="quiz" /> : null}
      </div>
    </div>}

    {parties.length > 0 && <div className="card" style={{ marginBottom: 14 }}>
      <div className="section-title">Classement ({parties.length})</div>
      {parties.map((p, k) => <div className="list-row" key={p.id}><span>{['🥇', '🥈', '🥉'][k] || k + 1}  <b>{p.nom}</b></span>
        <div className="row"><b>{p.score}/{p.total}</b><span className="muted" style={{ fontSize: 13 }}>{fmtDuree(p.duree_ms)}</span>
          <button className="btn danger small" onClick={async () => { if (confirm(`Supprimer la partie de ${p.nom} ?`)) { await supabase.from('mjf_quiz_parties').delete().eq('id', p.id); load() } }}>✕</button></div></div>)}
    </div>}

    {livre.length > 0 && <div className="card" style={{ marginBottom: 14 }}>
      <div className="section-title">Livre d’or ({livre.length})</div>
      {livre.map((m) => <div className="list-row" key={m.id}><div><div style={{ whiteSpace: 'pre-line' }}>{m.message}</div><div className="muted" style={{ fontSize: 13 }}>— {m.nom}</div></div>
        <button className="btn danger small" onClick={async () => { if (confirm('Supprimer ce message ?')) { await supabase.from('mjf_livredor').delete().eq('id', m.id); load() } }}>✕</button></div>)}
    </div>}

    {photos.length > 0 && <div className="card">
      <div className="section-title">Photos ({photos.length})</div>
      <div className="mod-grid">{photos.map((p) => <figure key={p.id}><a href={photoUrl(p.path)} target="_blank" rel="noopener"><img src={photoUrl(p.path)} alt="" loading="lazy" /></a><button onClick={() => delPhoto(p)}>✕</button></figure>)}</div>
    </div>}
  </div>
}

/* ======================= PARTAGER ======================= */
function TabPartager({ ev, patch, flush, showToast }) {
  const nav = useNavigate()
  const url = `${location.origin}/i/${ev.slug}`
  const [qr, setQr] = useState('')
  useEffect(() => { QRCode.toDataURL(url, { margin: 1, width: 600, errorCorrectionLevel: 'M' }).then(setQr) }, [url])
  const copy = async () => { try { await navigator.clipboard.writeText(url); showToast('Lien copié ✓') } catch (_) { showToast(url) } }
  const share = async () => { const text = `${ev.contenu?.nom || 'Notre invitation'} : découvrez votre invitation et répondez ici`; if (navigator.share) { try { await navigator.share({ title: ev.contenu?.nom, text, url }) } catch (_) {} } else open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`) }
  async function remove() {
    if (!confirm('Supprimer définitivement cet événement, ses réponses et ses jeux ?')) return
    const { error } = await supabase.from('mjf_events').delete().eq('id', ev.id)
    if (error) return showToast('Suppression impossible'); nav('/app')
  }
  return <div style={{ maxWidth: 640 }}>
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="toggle-row" style={{ borderBottom: 0 }}>
        <div><div className="section-title" style={{ margin: 0 }}>{ev.published ? 'Votre invitation est en ligne' : 'Publier l’invitation'}</div>
          <div className="muted" style={{ fontSize: 13 }}>{ev.published ? 'Toute personne qui a le lien peut la voir et répondre.' : 'Tant qu’elle n’est pas publiée, vous seul pouvez la voir.'}</div></div>
        <Toggle checked={ev.published} onChange={(v) => { patch({ published: v }); setTimeout(flush, 50) }} />
      </div>
    </div>
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="section-title">Le lien à envoyer</div>
      <div className="share-url"><input className="input" readOnly value={url} onFocus={(e) => e.target.select()} /><button className="btn small" onClick={copy}>Copier</button></div>
      <div className="row wrap" style={{ marginTop: 12 }}>
        <button className="btn accent small" onClick={share}>Partager (WhatsApp, SMS…)</button>
        <a className="btn ghost small" href={`/i/${ev.slug}`} target="_blank" rel="noopener">Ouvrir ↗</a>
      </div>
    </div>
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="section-title">QR codes</div>
      <div className="qr-box">
        {qr && <img src={qr} alt="QR code de l’invitation" />}
        <div style={{ display: 'grid', gap: 8 }}>
          {qr && <a className="btn ghost small" href={qr} download={`qr-invitation-${ev.slug}.png`}>Télécharger le QR de l’invitation</a>}
          <a className="btn ghost small" href={`/imprimer/${ev.slug}?type=invitation`} target="_blank" rel="noopener">Carte à imprimer : invitation ↗</a>
          <a className="btn ghost small" href={`/imprimer/${ev.slug}`} target="_blank" rel="noopener">Carte à imprimer : jeux du jour J ↗</a>
        </div>
      </div>
    </div>
    <div className="card">
      <div className="section-title">Zone sensible</div>
      <button className="btn danger" onClick={remove}>Supprimer l’événement</button>
    </div>
  </div>
}
