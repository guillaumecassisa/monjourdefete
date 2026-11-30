import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { rpc } from '../lib/supabase'
import { themeOf, themeVars } from '../lib/themes'
import '../invitation.css'

// Carte A5 à imprimer : QR code des jeux du jour J (ou de l'invitation)
export default function Imprimer() {
  const { slug } = useParams()
  const [sp] = useSearchParams()
  const kind = sp.get('type') === 'invitation' ? 'invitation' : 'jourj'
  const [ev, setEv] = useState(null), [qr, setQr] = useState('')
  const url = `${location.origin}/${kind === 'jourj' ? 'j' : 'i'}/${slug}`
  useEffect(() => {
    rpc('mjf_event_public', { p_slug: slug }).then(setEv)
    QRCode.toDataURL(url, { margin: 1, width: 700, errorCorrectionLevel: 'H' }).then(setQr)
  }, [slug])
  if (!ev) return <div className="spinner" />
  const t = themeOf(ev.theme)
  return <div style={{ padding: '20px 0' }}>
    <div className="no-print" style={{ textAlign: 'center', marginBottom: 16, fontFamily: 'Montserrat,sans-serif' }}>
      <button className="btn" onClick={() => print()}>Imprimer / enregistrer en PDF</button>
    </div>
    <div className="print-page" style={{ ...themeVars(t), boxShadow: '0 10px 40px -20px rgba(0,0,0,.4)' }}>
      {ev.theme === 'champetre' && <img src="/img/branch.webp" alt="" style={{ position: 'absolute', left: '-6mm', top: '-4mm', width: '120mm' }} />}
      {ev.theme === 'boheme' && <img src="/img/bouquet.webp" alt="" style={{ position: 'absolute', left: '-10mm', top: '-8mm', width: '95mm' }} />}
      <div style={{ position: 'absolute', top: '42mm', left: 0, right: 0 }}>
        <div style={{ fontFamily: t.caps, letterSpacing: '.28em', textTransform: 'uppercase', fontSize: '8.5pt', color: t.soft }}>{ev.contenu?.nom}</div>
        <div style={{ fontFamily: t.script, fontSize: '46pt', lineHeight: 1.05, marginTop: '2mm' }}>{kind === 'jourj' ? 'Jouez avec nous !' : 'Notre invitation'}</div>
        <p style={{ fontSize: '13pt', margin: '3mm auto 0', width: '110mm' }}>{kind === 'jourj' ? 'Scannez-moi : quiz, livre d’or et photos de la journée' : 'Scannez-moi pour découvrir l’invitation et répondre'}</p>
      </div>
      {qr && <div style={{ position: 'absolute', top: '95mm', left: '50%', transform: 'translateX(-50%)', background: '#fff', borderRadius: '6mm', padding: '4mm', boxShadow: '0 3mm 8mm -4mm rgba(0,0,0,.3)' }}><img src={qr} alt="" style={{ width: '58mm', height: '58mm' }} /></div>}
      <div style={{ position: 'absolute', top: '170mm', left: 0, right: 0, fontFamily: t.caps, letterSpacing: '.2em', textTransform: 'uppercase', fontSize: '7.5pt', color: t.soft }}>{url.replace(/^https?:\/\//, '')}</div>
    </div>
  </div>
}
