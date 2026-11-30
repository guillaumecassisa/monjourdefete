import { Link, Navigate, useParams } from 'react-router-dom'
import SiteShell from '../components/SiteShell'
import { published, articleBySlug, toHtml } from '../lib/blog'
import { useMeta } from '../lib/seo'

const fmt = (d) => { const t = new Date(d + 'T12:00:00'); return isNaN(t) ? d : t.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) }

export function BlogIndex() {
  useMeta('Blog : idées et conseils pour vos fêtes', 'Faire-part digital, organisation, jeux pour invités : nos conseils pour réussir mariages, baptêmes, anniversaires et toutes vos fêtes.')
  const list = published()
  return <SiteShell>
    <main className="lp-wrap blog">
      <div className="lp-head" style={{ marginTop: 40 }}><div className="lp-eyebrow">Le blog</div><h1>Idées & conseils <em>pour vos fêtes</em></h1>
        <p>Faire-part, organisation, animations : tout pour préparer un beau jour, simplement.</p></div>
      <div className="blog-list">
        {list.map((a) => <Link key={a.slug} to={'/blog/' + a.slug} className="blog-card">
          {a.date && <div className="blog-date">{fmt(a.date)}</div>}
          <h2>{a.title}</h2><p>{a.description}</p><span className="blog-more">Lire l’article →</span>
        </Link>)}
        {!list.length && <p className="muted" style={{ textAlign: 'center' }}>Les premiers articles arrivent bientôt.</p>}
      </div>
    </main>
  </SiteShell>
}

export function BlogArticle() {
  const { slug } = useParams()
  const a = articleBySlug(slug)
  useMeta(a?.title, a?.description)
  if (!a) return <Navigate to="/blog" replace />
  return <SiteShell>
    <main className="lp-wrap blog">
      <article className="prose">
        <Link to="/blog" className="blog-back">← Tous les articles</Link>
        {a.date && <div className="blog-date">{fmt(a.date)}</div>}
        <h1>{a.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: toHtml(a.body) }} />
      </article>
      <div className="blog-cta"><h2>Votre invitation animée, <em>en 10 minutes</em></h2>
        <p>Enveloppe qui s’ouvre, programme, réponses des invités et jeux du jour J. Gratuit pour commencer.</p>
        <Link className="btn accent lp-btn-big" to="/connexion">Créer mon invitation</Link></div>
    </main>
  </SiteShell>
}
