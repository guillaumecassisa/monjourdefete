import { useParams } from 'react-router-dom'
import { InvitationView } from './Invitation'
import { demoEvent } from '../lib/demos'

export default function Demo() {
  const { theme } = useParams()
  return <InvitationView key={theme} ev={demoEvent(theme)} />
}
