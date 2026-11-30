import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { rpc, photoUrl } from '../lib/supabase'
import { themeOf, themeVars } from '../lib/themes'
import '../invitation.css'

// Écran géant du jour J : classement du quiz + diaporama photos / livre d'or
export default function Ecran() {
  const { slug } = useParams()
  const [ev, setEv] = useState(null), [lb, setLb] = useState([]), [items, setItems] = useState([]), [i, setI] = useState(0), [qr, setQr] = useState('')
  useEffect(() => {
    rpc('mjf_event_public', { p_slug: slug }).then(setEv)
    QRCode.toDataURL(`${location.origin}/j/${slug}`, { margin: 1, width: 360 }).then(setQr)
    const load = async () => {
      const [l, p, g] = await Promise.all([rpc('mjf_quiz_classement', { p_slug: slug }), rpc('mjf_photos_lire', { p_slug: slug }), rpc('mjf_livredor_lire', { p_slug: slug })])
      setLb(l || []); setItems([...(p || []).map((x) => ({ k: 'p', ...x })), ...(g || []).map((x) => ({ k: 'm', ...x }))].sort(() => Math.random() - 0.5))
    }
    load(); const t1 = setInterval(load, 15000); const t2 = setInterval(() => setI((x) => x + 1), 7000)
    return () => { clearInterval(t1); clearInterval(t2) }
  }, [slug])
  if (!ev) return <div className="spinner" />
  const t = themeOf(ev.theme), cur = items.length ? items[i % items.length] : null
  const medal = ['🥇', '🥈', '🥉']
  return <div className="ecran" style={themeVars(t)}>
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <h1 style={{ fontFamily: t.script }}>{ev.contenu?.nom}</h1>
      <div style={{ fontFamily: t.caps, letterSpacing: '.24em', textTransform: 'uppercase', color: t.soft, fontSize: '2vh', margin: '1vh 0 2.5vh' }}>Classement du quiz</div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {lb.slice(0, 8).map((r, k) => <div className="lb-row" key={k}><span className="r">{medal[k] || k + 1}</span><span className="n">{r.nom}</span><b>{r.score}/{r.total}</b></div>)}
        {!lb.length && <p style={{ fontSize: '3vh', color: t.soft }}>Scannez le QR code pour jouer !</p>}
      </div>
      {qr && <div style={{ display: 'flex', alignItems: 'center', gap: '2vw', marginTop: '2vh' }}><img src={qr} alt="" style={{ width: '16vh', borderRadius: '1vh' }} /><span style={{ fontSize: '2.6vh' }}>Quiz, livre d’or et photos :<br />scannez-moi !</span></div>}
    </div>
    <div className="slide">
      {!cur && <div className="msg">Vos photos et messages apparaîtront ici ✦</div>}
      {cur?.k === 'p' && <img key={cur.path} src={photoUrl(cur.path)} alt="" />}
      {cur?.k === 'm' && <div className="msg" key={cur.created_at}>« {cur.message} »<div className="by" style={{ fontFamily: t.script }}>{cur.nom}</div></div>}
    </div>
  </div>
}
