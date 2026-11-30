import { useEffect } from 'react'
const BASE_TITLE = 'Mon Jour de Fête · Invitations animées et jeux du jour J'
export function useMeta(title, description) {
  useEffect(() => {
    const prev = document.title
    document.title = title ? `${title} · Mon Jour de Fête` : BASE_TITLE
    const tag = document.querySelector('meta[name="description"]')
    const prevDesc = tag?.getAttribute('content')
    if (tag && description) tag.setAttribute('content', description)
    return () => { document.title = prev; if (tag && prevDesc) tag.setAttribute('content', prevDesc) }
  }, [title, description])
}
