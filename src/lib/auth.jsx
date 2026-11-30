import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { supabase } from './supabase'

const AuthCtx = createContext({ session: undefined })
export const useSession = () => useContext(AuthCtx).session

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  return <AuthCtx.Provider value={{ session }}>{children}</AuthCtx.Provider>
}

export function Private({ children }) {
  const s = useSession()
  if (s === undefined) return <div className="spinner" />
  if (!s) return <Navigate to="/connexion" replace />
  return children
}

export function TopBar({ right }) {
  const s = useSession(), nav = useNavigate()
  return <header className="topbar"><div className="container">
    <Link to={s ? '/app' : '/'} className="logo"><img src="/favicon.svg" alt="" /><b>Mon Jour de Fête</b></Link>
    <div className="row">{right}{s ? <button className="btn ghost small" onClick={async () => { await supabase.auth.signOut(); nav('/') }}>Déconnexion</button>
      : <Link className="btn small" to="/connexion">Se connecter</Link>}</div>
  </div></header>
}

