import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

const SITE = 'https://monjourdefete.vercel.app'
const BLOG_DIR = 'src/content/blog'

function front(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/); const meta = {}
  if (m) for (const l of m[1].split(/\r?\n/)) { const i = l.indexOf(':'); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, '') }
  return meta
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Après le build : pages HTML avec titre/description propres (blog, pages légales), sitemap.xml et robots.txt
function seoPages() {
  return {
    name: 'mjf-seo', apply: 'build',
    closeBundle() {
      const out = 'dist', tpl = fs.readFileSync(path.join(out, 'index.html'), 'utf8')
      const today = new Date().toISOString().slice(0, 10)
      const pages = [
        { url: '/', title: null },
        { url: '/blog', title: 'Blog : idées et conseils pour vos fêtes · Mon Jour de Fête', desc: 'Faire-part digital, organisation, jeux pour invités : nos conseils pour réussir mariages, baptêmes, anniversaires et toutes vos fêtes.' },
        { url: '/mentions-legales', title: 'Mentions légales · Mon Jour de Fête', desc: 'Mentions légales du site Mon Jour de Fête.' },
        { url: '/confidentialite', title: 'Politique de confidentialité · Mon Jour de Fête', desc: 'Quelles données Mon Jour de Fête collecte, pourquoi et comment exercer vos droits.' },
      ]
      if (fs.existsSync(BLOG_DIR)) for (const f of fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'))) {
        const meta = front(fs.readFileSync(path.join(BLOG_DIR, f), 'utf8'))
        if (meta.date && meta.date > today) continue
        pages.push({ url: '/blog/' + f.replace(/\.md$/, ''), title: `${meta.title} · Mon Jour de Fête`, desc: meta.description, date: meta.date, article: true })
      }
      for (const p of pages) {
        if (!p.title) continue
        let html = tpl.replace(/<title>.*?<\/title>/, `<title>${esc(p.title)}</title>`)
          .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc || '')}">`)
          .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.title)}">`)
          .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc || '')}">`)
          .replace('</head>', `<link rel="canonical" href="${SITE}${p.url}">${p.article ? '<meta property="og:type" content="article">' : ''}\n</head>`)
        const dir = path.join(out, p.url); fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, 'index.html'), html)
      }
      const sm = pages.map((p) => `<url><loc>${SITE}${p.url}</loc>${p.date ? `<lastmod>${p.date}</lastmod>` : ''}</url>`).join('')
      fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sm}</urlset>\n`)
      fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /app\nDisallow: /i/\nDisallow: /j/\nDisallow: /imprimer/\nSitemap: ${SITE}/sitemap.xml\n`)
    },
  }
}

export default defineConfig({ plugins: [react(), seoPages()] })
