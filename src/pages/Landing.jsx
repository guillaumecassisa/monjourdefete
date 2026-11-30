import { Link } from 'react-router-dom'
import { TopBar, useSession } from '../lib/auth'
import { THEMES, themeVars } from '../lib/themes'
import { PREMIUM_FEATURES, FREE_QUIZ_MAX } from '../lib/plan'
import InvitationCard from '../components/InvitationCard'
import BackdropEnvelope from '../components/BackdropEnvelope'
import '../invitation.css'

const in3months = new Date(Date.now() + 90 * 864e5); in3months.setHours(15, 0, 0, 0)
const SAMPLES = {
  champetre: { surtitre: 'Nous avons la joie de vous convier à notre', nom: 'Julie & Marc', soustitre: 'mariage', lieu: 'Domaine des Oliviers\nProvence', phrase: 'Nous comptons sur vous !' },
  boheme: { surtitre: 'Nous avons la joie de vous convier au baptême de', nom: 'Rose', lieu: 'Église Saint-Pierre', phrase: 'Avec tout notre amour' },
  elegant: { surtitre: 'Ensemble, avec leurs familles', nom: 'Clara & Hugo', soustitre: 'se marient', lieu: 'Château de la Tour', phrase: 'Réponse souhaitée' },
  confettis: { surtitre: 'Venez fêter', nom: 'Sophie', soustitre: 'ses 30 ans !', lieu: 'La Guinguette du port', phrase: 'Ça va être la fête !' },
}

function Mini({ theme, rotate = 0, style }) {
  const t = THEMES[theme]
  return <div style={{ ...themeVars(t), position: 'relative', aspectRatio: '1/1.42', containerType: 'inline-size', transform: `rotate(${rotate}deg)`, ...style }}>
    <InvitationCard event={{ theme, date_event: in3months.toISOString(), contenu: SAMPLES[theme] }} />
  </div>
}

export default function Landing() {
  const s = useSession()
  const cta = s ? '/app' : '/connexion'
  return <>
    <TopBar />
    <BackdropEnvelope event={{ theme: 'champetre', date_event: in3months.toISOString(), contenu: SAMPLES.champetre }} />
    <main className="landing">
    <section className="hero"><div className="col">
      <div className="glass">
        <div className="kicker" style={{ fontFamily: 'var(--app-caps)', letterSpacing: '.22em', fontSize: 12, color: 'var(--app-soft)', textTransform: 'uppercase' }}>Mariage · Baptême · Anniversaire · Naissance</div>
        <h1 style={{ marginTop: 12 }}>Des invitations qui s’ouvrent comme une <em>vraie enveloppe</em></h1>
        <p className="lead">Créez votre invitation animée en quelques minutes, suivez les réponses de vos invités, puis animez le jour J avec un quiz, un livre d’or et un mur photos. Tout depuis votre téléphone.</p>
        <div className="row wrap"><Link className="btn accent" to={cta}>Créer mon invitation gratuitement</Link><a className="btn ghost" href="#comment">Comment ça marche ?</a></div>
        <p className="muted scroll-hint" style={{ fontSize: 13, marginTop: 14 }}>↓ Faites défiler : l’enveloppe s’ouvre</p>
      </div>
    </div></section>
    <div className="spacer" />

    <section className="section"><div className="col"><div className="glass">
      <div className="kicker">Tout-en-un</div>
      <h2>De l’invitation au jour J</h2>
      <div className="features">
        <div className="card feature"><div className="ico">💌</div><h3>Invitation animée</h3><p className="muted">L’enveloppe s’ouvre au fil du défilement et laisse sortir votre carte, puis le programme et les itinéraires.</p></div>
        <div className="card feature"><div className="ico">✅</div><h3>Réponses en direct</h3><p className="muted">Vos invités répondent en un clic : présence, nombre de personnes, enfants. Votre liste se colore en vert au fil des réponses.</p></div>
        <div className="card feature"><div className="ico">🎲</div><h3>Jeux du jour J</h3><p className="muted">Un QR code sur les tables : quiz sur les mariés ou le bébé avec classement, livre d’or et mur photos partagé.</p></div>
      </div>
    </div></div></section>

    <section className="section"><div className="col"><div className="glass">
      <div className="kicker">Thèmes</div>
      <h2>Choisissez votre style</h2>
      <div className="themes-strip">{Object.entries(THEMES).map(([k, t]) => <div key={k}>
        <Mini theme={k} style={{ boxShadow: '0 14px 30px -18px rgba(0,0,0,.35)', borderRadius: 4 }} />
        <div style={{ marginTop: 8, fontWeight: 600 }}>{t.nom} {t.premium && <span className="badge">★ Premium</span>}</div>
      </div>)}</div>
    </div></div></section>

    <section className="section" id="comment"><div className="col"><div className="glass">
      <div className="kicker">Simple</div>
      <h2>Comment ça marche ?</h2>
      <ol className="steps">
        <li><div><b>Créez votre événement</b><div className="muted">Connexion par e-mail, sans mot de passe. Choisissez le type de fête et un thème.</div></div></li>
        <li><div><b>Personnalisez</b><div className="muted">Textes, date, lieux, programme, photo, questions du formulaire… l’aperçu se met à jour en direct.</div></div></li>
        <li><div><b>Partagez le lien</b><div className="muted">Par WhatsApp, SMS ou e-mail. Suivez les réponses depuis votre tableau de bord.</div></div></li>
        <li><div><b>Le jour J, place aux jeux</b><div className="muted">Imprimez la carte QR code pour les tables et projetez le classement sur grand écran.</div></div></li>
      </ol>
    </div></div></section>

    <section className="section"><div className="col"><div className="glass">
      <div className="kicker">Tarifs</div>
      <h2>Gratuit, avec des options en plus</h2>
      <div className="pricing">
        <div className="card"><div className="muted">Gratuit</div><div className="price">0 €</div>
          <ul><li>Invitation animée (thèmes Champêtre et Confettis)</li><li>Programme et itinéraires</li><li>Réponses des invités et suivi de la liste</li><li>Quiz jusqu’à {FREE_QUIZ_MAX} questions et livre d’or</li><li>QR codes à imprimer</li></ul>
          <Link className="btn ghost block" style={{ marginTop: 16 }} to={cta}>Commencer</Link></div>
        <div className="card" style={{ borderColor: '#d9c08a' }}><div className="muted">Premium <span className="badge">Bientôt</span></div><div className="price">par événement</div>
          <ul>{Object.values(PREMIUM_FEATURES).map((f) => <li key={f}>{f}</li>)}</ul>
          <p className="muted" style={{ fontSize: 13, marginTop: 14 }}>Pendant le lancement, toutes les options sont offertes.</p></div>
      </div>
    </div></div></section>

    <div style={{ height: '40vh' }} />
    <footer className="footer"><span className="glass" style={{ padding: '8px 14px' }}>Mon Jour de Fête · fait avec ♥ en Provence</span></footer>
    </main>
  </>
}
