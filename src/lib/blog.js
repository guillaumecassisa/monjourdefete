import { marked } from 'marked'

// Articles : un fichier Markdown par article dans src/content/blog/<slug>.md
// En-tête : title, description, date (AAAA-MM-JJ). Un article daté dans le futur n'est pas affiché.
const files = import.meta.glob('../content/blog/*.md', { query: '?raw', import: 'default', eager: true })

export function parseFront(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  const meta = {}
  if (!m) return { meta, body: raw }
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':'); if (i < 0) continue
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  }
  return { meta, body: m[2] }
}

const today = () => new Date().toISOString().slice(0, 10)

export const ARTICLES = Object.entries(files).map(([path, raw]) => {
  const slug = path.split('/').pop().replace(/\.md$/, '')
  const { meta, body } = parseFront(raw)
  return { slug, title: meta.title || slug, description: meta.description || '', date: meta.date || '', body }
}).sort((a, b) => b.date.localeCompare(a.date))

export const published = () => ARTICLES.filter((a) => !a.date || a.date <= today())
export const articleBySlug = (slug) => published().find((a) => a.slug === slug)
export const toHtml = (md) => marked.parse(md)
