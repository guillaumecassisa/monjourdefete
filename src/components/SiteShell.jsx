import { Link } from 'react-router-dom'
import { useSession } from '../lib/auth'
import '../landing.css'

export function SiteNav() {
  const s = useSession()
  return <header className="lp-nav"><div className="lp-wrap">
    <Link to="/" className="logo"><img src="/favicon.svg" alt="" /><b>Mon Jour de Fête</b></Link>
    <nav className="lp-links"><Link to="/#ouvertures">Ouvertures</Link><Link to="/#themes">Thèmes</Link><Link to="/#tarifs">Tarifs</Link><Link to="/blog">Blog</Link></nav>
    <div className="row">{!s && <Link to="/connexion" className="lp-login">Connexion</Link>}<Link className="btn accent small" to={s ? '/app' : '/connexion'}>{s ? 'Mon espace' : <><span className="hide-sm">Créer mon invitation</span><span className="show-sm">Commencer</span></>}</Link></div>
  </div></header>
}

export function SiteFooter() {
  return <footer className="lp-footer"><div className="lp-wrap">
    <div className="logo"><img src="/favicon.svg" alt="" /><b>Mon Jour de Fête</b></div>
    <nav className="lp-foot-links"><Link to="/blog">Blog</Link><Link to="/exemple/champetre">Voir un exemple</Link><Link to="/mentions-legales">Mentions légales</Link><Link to="/confidentialite">Confidentialité</Link></nav>
    <p className="muted">Invitations animées et jeux du jour J · fait avec ♥ en Provence · © {new Date().getFullYear()}</p>
  </div></footer>
}

export default function SiteShell({ children }) {
  return <div className="lp"><SiteNav />{children}<SiteFooter /></div>
}
