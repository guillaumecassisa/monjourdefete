import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../lib/auth'
import { THEMES, themeVars } from '../lib/themes'
import { PREMIUM_FEATURES, FREE_QUIZ_MAX } from '../lib/plan'
import { demoEvent } from '../lib/demos'
import InvitationCard from '../components/InvitationCard'
import LoopEnvelope from '../components/LoopEnvelope'
import '../invitation.css'
import '../landing.css'

function Phone({ children, tilt = 0, className = '' }) {
  return <div className={'phone ' + className} style={{ transform: `rotate(${tilt}deg)` }}><div className="phone-screen">{children}</div></div>
}
function Card({ theme }) {
  const ev = demoEvent(theme)
  return <div style={{ ...themeVars(THEMES[theme]), position: 'relative', aspectRatio: '1/1.42', containerType: 'inline-size' }}><InvitationCard event={ev} /></div>
}

const FAQ = [
  ['Mes invités doivent-ils installer une application ?', 'Non. Ils reçoivent un simple lien (WhatsApp, SMS, e-mail) qui s’ouvre dans leur navigateur, sur téléphone comme sur ordinateur.'],
  ['Combien de temps faut-il pour créer mon invitation ?', 'Une dizaine de minutes : choisissez un thème, remplissez vos textes et votre programme, l’aperçu se met à jour en direct.'],
  ['Puis-je modifier l’invitation après l’avoir envoyée ?', 'Oui, à tout moment. Le lien reste le même : vos invités voient toujours la dernière version.'],
  ['Comment fonctionnent les jeux du jour J ?', 'Vous imprimez une carte avec un QR code pour les tables. Vos invités scannent et accèdent au quiz, au livre d’or et au mur photos. Le classement peut être projeté sur grand écran.'],
  ['Mes données et celles de mes invités sont-elles protégées ?', 'Les réponses ne sont visibles que par vous, depuis votre espace. Vous pouvez les exporter ou les supprimer quand vous voulez.'],
  ['C’est vraiment gratuit ?', 'Oui : l’invitation animée, les réponses et les jeux de base sont gratuits. Des options Premium (thèmes, musique, mur photos, écran géant) arriveront prochainement.'],
]

export default function Landing() {
  const s = useSession()
  const cta = s ? '/app' : '/connexion'
  const [open, setOpen] = useState(0)
  return <div className="lp">
    {/* navigation */}
    <header className="lp-nav"><div className="lp-wrap">
      <Link to="/" className="logo"><img src="/favicon.svg" alt="" /><b>Mon Jour de Fête</b></Link>
      <nav className="lp-links"><a href="#ouvertures">Ouvertures</a><a href="#themes">Thèmes</a><a href="#jour-j">Jour J</a><a href="#tarifs">Tarifs</a><a href="#faq">Questions</a></nav>
      <div className="row">{!s && <Link to="/connexion" className="lp-login">Connexion</Link>}<Link className="btn accent small" to={cta}>{s ? 'Mon espace' : <><span className="hide-sm">Créer mon invitation</span><span className="show-sm">Commencer</span></>}</Link></div>
    </div></header>

    {/* héro */}
    <section className="lp-hero"><div className="lp-wrap lp-hero-grid">
      <div className="lp-hero-txt">
        <div className="lp-eyebrow">Faire-part & invitations digitales</div>
        <h1>Votre invitation s’ouvre comme une <em>vraie enveloppe</em></h1>
        <p className="lp-lead">Mariage, baptême, anniversaire… Créez une invitation animée en quelques minutes, recevez les réponses de vos invités en direct et animez le jour J avec un quiz, un livre d’or et un mur photos.</p>
        <div className="row wrap" style={{ gap: 10 }}>
          <Link className="btn accent lp-btn-big" to={cta}>Créer mon invitation gratuitement</Link>
          <Link className="btn ghost lp-btn-big" to="/exemple/champetre">Voir un exemple</Link>
        </div>
        <div className="lp-reassure"><span>✓ Gratuit pour commencer</span><span>✓ Sans application pour vos invités</span><span>✓ Modifiable à tout moment</span></div>
      </div>
      <div className="lp-hero-visual">
        <div className="lp-blob" />
        <Phone tilt={-3}><div className="ph-inv" style={{ background: THEMES.champetre.bg }}>
          <div className="ph-intro" style={{ fontFamily: THEMES.champetre.script, color: THEMES.champetre.ink }}>un grand jour se prépare…</div>
          <LoopEnvelope event={demoEvent('champetre')} />
          <div className="ph-hint">Touchez l’enveloppe</div>
        </div></Phone>
        <div className="lp-float lp-float-1"><b>✓</b> Paul a répondu : <span>2 personnes</span></div>
        <div className="lp-float lp-float-2">🥇 Tatie Rose · 14/15</div>
      </div>
    </div></section>

    {/* ouvertures animées */}
    <section className="lp-sec" id="ouvertures"><div className="lp-wrap">
      <div className="lp-head"><div className="lp-eyebrow">Ouvertures animées</div><h2>Une première impression <em>inoubliable</em></h2>
        <p>Avant même de lire, vos invités ouvrent leur enveloppe : le cachet saute, le rabat se soulève et votre carte apparaît. Couleurs, initiale du cachet et carte s’accordent à votre thème.</p></div>
      <div className="lp-openings">{Object.keys(THEMES).map((k, i) => <Link to={`/exemple/${k}`} key={k} className="lp-opening">
        <div className="lp-opening-stage" style={{ background: THEMES[k].bg }}><LoopEnvelope event={demoEvent(k)} delay={-i * 1.6} /></div>
        <div className="lp-opening-txt"><b>{THEMES[k].nom}</b>{THEMES[k].premium && <span className="badge">★ Premium</span>}<span className="lp-arrow">Voir →</span></div>
      </Link>)}</div>
    </div></section>

    {/* expérience invité */}
    <section className="lp-sec lp-tint"><div className="lp-wrap">
      <div className="lp-head"><div className="lp-eyebrow">Côté invités</div><h2>Simple comme <em>un lien</em></h2></div>
      <div className="lp-guest">
        {[['1', 'Ils reçoivent le lien', 'Par WhatsApp, SMS ou e-mail. Aucune application à installer.', 'champetre'],
          ['2', 'Ils ouvrent l’enveloppe', 'L’animation dévoile votre carte, puis le programme et les itinéraires.', 'boheme'],
          ['3', 'Ils répondent en un clic', 'Présence, nombre de personnes, enfants, petit mot : tout arrive dans votre espace.', 'rsvp']].map(([n, t, d, th]) => <div className="lp-guest-step" key={n}>
          <Phone>{th === 'rsvp' ? <div className="ph-rsvp"><div className="ph-rsvp-title">Serez-vous là ?</div><div className="ph-field">Famille Martin</div><div className="ph-stepper"><span>−</span><b>3</b><span>+</span></div><div className="ph-choice on">Avec joie, nous serons là</div><div className="ph-choice">Nous ne pourrons pas venir</div><div className="ph-send">Envoyer ma réponse</div></div>
            : <div className="ph-card" style={{ background: THEMES[th].bg }}><Card theme={th} /></div>}</Phone>
          <div className="lp-step-n">{n}</div><h3>{t}</h3><p>{d}</p>
        </div>)}
      </div>
    </div></section>

    {/* thèmes */}
    <section className="lp-sec" id="themes"><div className="lp-wrap">
      <div className="lp-head"><div className="lp-eyebrow">Thèmes</div><h2>Un style pour <em>chaque fête</em></h2><p>Touchez un thème pour ouvrir l’invitation d’exemple, avec sa musique et son formulaire de réponse.</p></div>
      <div className="lp-themes">{Object.entries(THEMES).map(([k, t]) => <Link key={k} to={`/exemple/${k}`} className="lp-theme">
        <div className="lp-theme-card" style={{ background: t.bg }}><Card theme={k} /></div>
        <div className="lp-theme-txt"><b>{t.nom}</b> {t.premium && <span className="badge">★ Premium</span>}<div className="muted">{t.desc}</div></div>
      </Link>)}</div>
    </div></section>

    {/* réponses */}
    <section className="lp-sec lp-tint"><div className="lp-wrap lp-split">
      <div>
        <div className="lp-eyebrow">Réponses & suivi</div><h2>Fini les tableurs, <em>tout est là</em></h2>
        <ul className="lp-checks">
          <li><b>Réponses en direct</b> présence, nombre de personnes, enfants, allergies.</li>
          <li><b>Votre liste d’invités</b> par famille, qui passe au vert au fil des réponses.</li>
          <li><b>Formulaire sur mesure</b> : choisissez les questions à poser.</li>
          <li><b>Export</b> en un clic pour le traiteur ou le plan de table.</li>
        </ul>
        <Link className="btn accent" to={cta}>Commencer gratuitement</Link>
      </div>
      <div className="lp-dash">
        <div className="lp-dash-stats"><div><b>86</b><span>personnes</span></div><div><b>34</b><span>foyers</span></div><div><b>12</b><span>enfants</span></div></div>
        <div className="lp-dash-label">Famille Martin · 5/6</div>
        <div className="chips">{['Paul', 'Marie', 'Tatie Rose', 'Hugo', 'Léa'].map((n) => <span key={n} className="chip present">{n}</span>)}<span className="chip">Jean</span></div>
        <div className="lp-dash-label" style={{ marginTop: 12 }}>Amis · 3/5</div>
        <div className="chips">{['Clara', 'Tom', 'Inès'].map((n) => <span key={n} className="chip present">{n}</span>)}<span className="chip">Yanis</span><span className="chip">Zoé</span></div>
      </div>
    </div></section>

    {/* jour J */}
    <section className="lp-sec" id="jour-j"><div className="lp-wrap lp-split lp-split-rev">
      <div className="lp-jj-visual">
        <Phone tilt={3}><div className="ph-quiz"><div className="ph-quiz-top">Question 3 / 15</div><div className="ph-quiz-bar"><i /></div><div className="ph-quiz-q">Où les mariés se sont-ils rencontrés ?</div>
          {['À la fac', 'Au travail', 'En soirée', 'En voyage'].map((o, i) => <div key={o} className={'ph-opt' + (i === 2 ? ' sel' : '')}><b>{'ABCD'[i]}</b>{o}</div>)}</div></Phone>
      </div>
      <div>
        <div className="lp-eyebrow">Le jour J</div><h2>Vos invités <em>jouent</em> avec vous</h2>
        <div className="lp-games">
          <div><span>🎲</span><b>Quiz avec classement</b><p>Vos questions sur les mariés, le bébé ou la star du jour. Les plus rapides départagent les ex aequo.</p></div>
          <div><span>💌</span><b>Livre d’or</b><p>Des messages à garder pour toujours, sans feutre qui bave.</p></div>
          <div><span>📷</span><b>Mur photos</b><p>Toutes les photos de vos invités réunies au même endroit.</p></div>
          <div><span>📺</span><b>Écran géant</b><p>Classement et photos projetés en direct pendant la réception.</p></div>
        </div>
        <p className="muted" style={{ fontSize: 14 }}>Un QR code sur les tables suffit : la carte à imprimer est générée pour vous.</p>
      </div>
    </div></section>

    {/* comment ça marche */}
    <section className="lp-sec lp-tint"><div className="lp-wrap">
      <div className="lp-head"><div className="lp-eyebrow">Comment ça marche</div><h2>Prête en <em>trois étapes</em></h2></div>
      <div className="lp-steps">
        <div><div className="lp-step-n">1</div><h3>Créez</h3><p>Connexion par e-mail, sans mot de passe. Choisissez votre type de fête et votre thème.</p></div>
        <div><div className="lp-step-n">2</div><h3>Personnalisez</h3><p>Textes, date, lieux, programme, photo, questions du formulaire : l’aperçu se met à jour en direct.</p></div>
        <div><div className="lp-step-n">3</div><h3>Partagez</h3><p>Envoyez le lien par WhatsApp ou SMS, et suivez les réponses depuis votre téléphone.</p></div>
      </div>
      <div style={{ textAlign: 'center', marginTop: 26 }}><Link className="btn accent lp-btn-big" to={cta}>Créer mon invitation</Link></div>
    </div></section>

    {/* tarifs */}
    <section className="lp-sec" id="tarifs"><div className="lp-wrap">
      <div className="lp-head"><div className="lp-eyebrow">Tarifs</div><h2>Gratuit, <em>vraiment</em></h2><p>Créez et envoyez votre invitation sans payer. Les options Premium arrivent bientôt.</p></div>
      <div className="lp-prices">
        <div className="lp-price"><div className="lp-price-name">Gratuit</div><div className="lp-price-amount">0 €</div><div className="muted">pour toujours</div>
          <ul><li>Invitation animée (Champêtre, Confettis)</li><li>Programme et itinéraires</li><li>Réponses des invités et suivi de la liste</li><li>Quiz jusqu’à {FREE_QUIZ_MAX} questions et livre d’or</li><li>QR codes à imprimer</li></ul>
          <Link className="btn ghost block" to={cta}>Commencer</Link></div>
        <div className="lp-price lp-price-pro"><div className="lp-price-name">Premium <span className="badge">Bientôt</span></div><div className="lp-price-amount">Offert</div><div className="muted">pendant le lancement</div>
          <ul><li>Tout le gratuit, plus :</li>{Object.values(PREMIUM_FEATURES).map((f) => <li key={f}>{f}</li>)}</ul>
          <Link className="btn accent block" to={cta}>En profiter</Link></div>
      </div>
    </div></section>

    {/* FAQ */}
    <section className="lp-sec lp-tint" id="faq"><div className="lp-wrap" style={{ maxWidth: 760 }}>
      <div className="lp-head"><div className="lp-eyebrow">Questions</div><h2>On vous <em>répond</em></h2></div>
      <div className="lp-faq">{FAQ.map(([q, a], i) => <div key={i} className={'lp-faq-item' + (open === i ? ' on' : '')}>
        <button onClick={() => setOpen(open === i ? -1 : i)}><span>{q}</span><i>{open === i ? '−' : '+'}</i></button>
        <div className="lp-faq-a"><p>{a}</p></div>
      </div>)}</div>
    </div></section>

    {/* appel final */}
    <section className="lp-final"><div className="lp-wrap">
      <h2>Votre jour de fête <em>commence ici</em></h2>
      <p>Créez votre invitation maintenant, envoyez-la ce soir.</p>
      <div className="row wrap" style={{ justifyContent: 'center', gap: 10 }}><Link className="btn lp-btn-big lp-btn-light" to={cta}>Créer mon invitation gratuitement</Link><Link className="btn ghost lp-btn-big lp-btn-outline" to="/exemple/boheme">Voir un exemple</Link></div>
    </div></section>

    <footer className="lp-footer"><div className="lp-wrap">
      <div className="logo"><img src="/favicon.svg" alt="" /><b>Mon Jour de Fête</b></div>
      <p className="muted">Invitations animées et jeux du jour J · fait avec ♥ en Provence · © {new Date().getFullYear()}</p>
    </div></footer>
  </div>
}
