import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { TopBar, useSession } from '../lib/auth'

export default function Login() {
  const s = useSession()
  const [email, setEmail] = useState(''), [sent, setSent] = useState(false), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (s) return <Navigate to="/app" replace />
  async function send(e) {
    e.preventDefault(); setErr('')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Adresse e-mail invalide.')
    setBusy(true)
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: location.origin + '/app' } })
    setBusy(false)
    if (error) setErr(error.status === 429 ? 'Trop de demandes, réessayez dans quelques minutes.' : 'L’envoi a échoué : ' + error.message)
    else setSent(true)
  }
  return <>
    <TopBar />
    <div className="auth">
      {sent ? <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 42 }}>📬</div>
        <h1>Vérifiez vos e-mails</h1>
        <p className="muted">Nous avons envoyé un lien de connexion à <b>{email}</b>. Ouvrez-le sur cet appareil pour accéder à votre espace.</p>
        <button className="btn ghost" style={{ marginTop: 16 }} onClick={() => setSent(false)}>Changer d’adresse</button>
      </div> : <form className="card" onSubmit={send}>
        <h1>Votre espace</h1>
        <p className="muted" style={{ marginBottom: 18 }}>Pas de mot de passe : recevez un lien de connexion par e-mail. Le compte est créé automatiquement la première fois.</p>
        <div className="field"><label className="label">Adresse e-mail</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.fr" autoComplete="email" autoFocus /></div>
        <button className="btn accent block" disabled={busy}>{busy ? 'Envoi…' : 'Recevoir mon lien de connexion'}</button>
        {err && <p style={{ color: 'var(--app-danger)', marginTop: 10 }}>{err}</p>}
        <p className="muted" style={{ fontSize: 12, marginTop: 14, textAlign: 'center' }}>En continuant, vous acceptez notre <a href="/confidentialite" target="_blank" rel="noopener">politique de confidentialité</a>.</p>
      </form>}
    </div>
  </>
}
