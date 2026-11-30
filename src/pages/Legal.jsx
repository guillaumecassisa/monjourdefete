import { Link } from 'react-router-dom'
import SiteShell from '../components/SiteShell'
import { LEGAL as L } from '../lib/legal'
import { useMeta } from '../lib/seo'

const Mail = () => <a href={'mailto:' + L.email}>{L.email}</a>

export function MentionsLegales() {
  useMeta('Mentions légales', 'Mentions légales du site Mon Jour de Fête : éditeur, hébergement, propriété intellectuelle.')
  return <SiteShell><main className="lp-wrap blog"><article className="prose">
    <h1>Mentions légales</h1>
    <p className="muted">Dernière mise à jour : {L.majLegal}</p>

    <h2>Éditeur du site</h2>
    <p>Le site <b>{L.site}</b> ({L.url}) est édité par :<br />
      {L.editeur}{L.statut && <>, {L.statut}</>}<br />
      {L.adresse && <>{L.adresse}<br /></>}
      {L.ville}<br />
      {L.siret && <>SIRET : {L.siret}<br /></>}
      Contact : <Mail /></p>
    <p>Directeur de la publication : {L.directeur}.</p>

    <h2>Hébergement</h2>
    <p>Le site est hébergé par <b>Vercel Inc.</b>, 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (vercel.com).</p>
    <p>Les données (comptes, événements, réponses des invités, photos) sont hébergées par <b>Supabase Inc.</b> (supabase.com), sur des serveurs situés dans l’Union européenne (Paris, France).</p>

    <h2>Propriété intellectuelle</h2>
    <p>La structure du site, ses textes, illustrations, thèmes graphiques et son code sont la propriété de l’éditeur, sauf mention contraire. Toute reproduction sans autorisation est interdite.</p>
    <p>Les contenus déposés par les utilisateurs (textes d’invitation, photos, messages du livre d’or) restent la propriété de leurs auteurs, qui garantissent disposer des droits nécessaires, notamment le droit à l’image des personnes photographiées. L’éditeur peut retirer tout contenu manifestement illicite qui lui est signalé à <Mail />.</p>

    <h2>Responsabilité</h2>
    <p>Chaque organisateur est responsable du contenu de son invitation et de l’usage qu’il fait des réponses de ses invités. L’éditeur s’efforce d’assurer la disponibilité du service sans pouvoir la garantir en permanence.</p>

    <h2>Données personnelles</h2>
    <p>Voir notre <Link to="/confidentialite">politique de confidentialité</Link>.</p>
  </article></main></SiteShell>
}

export function Confidentialite() {
  useMeta('Politique de confidentialité', 'Quelles données Mon Jour de Fête collecte, pourquoi, combien de temps et comment exercer vos droits.')
  return <SiteShell><main className="lp-wrap blog"><article className="prose">
    <h1>Politique de confidentialité</h1>
    <p className="muted">Dernière mise à jour : {L.majLegal}</p>
    <p>Cette page explique quelles données personnelles {L.site} traite, pourquoi, et comment exercer vos droits, conformément au Règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés.</p>

    <h2>Qui est responsable ?</h2>
    <p><b>Pour les comptes organisateurs</b>, le responsable du traitement est l’éditeur du site : {L.editeur}, {L.ville}, <Mail />.</p>
    <p><b>Pour les réponses des invités</b> (réponse à une invitation, livre d’or, photos, quiz), c’est l’organisateur de l’événement qui décide de les collecter et qui les utilise. {L.site} agit pour son compte, comme sous-traitant : nous les hébergeons et les affichons uniquement à l’organisateur.</p>

    <h2>Les données que nous traitons</h2>
    <ul>
      <li><b>Organisateurs</b> : adresse e-mail (connexion par lien magique), contenu de l’invitation (prénoms, date, lieux, programme, textes, photos), liste d’invités saisie par l’organisateur.</li>
      <li><b>Invités qui répondent</b> : nom, présence, nombre de personnes et d’enfants, message facultatif.</li>
      <li><b>Jeux du jour J</b> : pseudo et réponses au quiz, messages du livre d’or, photos déposées avec le nom indiqué.</li>
      <li><b>Professionnels contactés</b> (prestataires d’événements) : nom de l’entreprise, adresse e-mail professionnelle publiée sur son site, ville, historique de nos échanges.</li>
    </ul>
    <p>Merci de ne pas indiquer d’informations de santé dans le champ « message » au-delà de ce qui est utile à l’organisateur (par exemple une allergie à signaler au traiteur) : ce champ n’est lu que par lui.</p>

    <h2>Pourquoi et sur quelle base ?</h2>
    <ul>
      <li>Fournir le service (création de l’invitation, envoi des réponses à l’organisateur, jeux) : <b>exécution du contrat</b> avec l’organisateur.</li>
      <li>Sécuriser le service et prévenir les abus : <b>intérêt légitime</b>.</li>
      <li>Présenter notre service à des professionnels de l’événementiel : <b>intérêt légitime</b>. Chaque message permet de s’opposer à tout nouvel envoi, d’une simple réponse.</li>
    </ul>
    <p>Nous ne vendons aucune donnée, n’affichons pas de publicité et n’utilisons pas les données des invités à des fins commerciales.</p>

    <h2>Destinataires et hébergement</h2>
    <p>Les réponses des invités ne sont visibles que par l’organisateur de l’événement, depuis son espace connecté. Les photos et messages du livre d’or peuvent être visibles des autres invités qui ont le lien de l’événement, et affichés sur l’écran de la fête si l’organisateur l’active.</p>
    <p>Nos prestataires techniques : <b>Supabase</b> (base de données et stockage, serveurs à Paris, Union européenne) et <b>Vercel</b> (hébergement du site, qui peut traiter des données techniques de connexion hors de l’UE, encadré par les clauses contractuelles types de la Commission européenne).</p>

    <h2>Combien de temps ?</h2>
    <ul>
      <li>Les données d’un événement (invitation, réponses, jeux, photos) sont conservées tant que l’organisateur ne supprime pas l’événement. La suppression depuis l’onglet « Partager » efface définitivement l’événement et tout son contenu.</li>
      <li>Le compte organisateur est conservé jusqu’à sa suppression, sur simple demande à <Mail />.</li>
      <li>Les coordonnées des professionnels contactés sont conservées au plus 3 ans après le dernier échange, et supprimées immédiatement en cas d’opposition.</li>
    </ul>

    <h2>Cookies et traceurs</h2>
    <p>{L.site} n’utilise ni cookie publicitaire ni outil de mesure d’audience. Seul un élément strictement nécessaire est enregistré dans votre navigateur pour garder l’organisateur connecté à son espace ; il ne requiert pas de consentement. Les polices de caractères sont hébergées sur nos serveurs, sans appel à des services tiers.</p>

    <h2>Vos droits</h2>
    <p>Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données. Invité, adressez-vous d’abord à l’organisateur de l’événement ; vous pouvez aussi nous écrire et nous transmettrons. Pour toute demande : <Mail />. Nous répondons sous un mois.</p>
    <p>Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (cnil.fr).</p>
  </article></main></SiteShell>
}
