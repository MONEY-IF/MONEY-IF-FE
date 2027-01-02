import { useNavigate } from 'react-router'
import StatusScreen from '../../components/status-screen/StatusScreen'
import { transition } from '../consult/transition'

/** 없는 주소로 들어왔을 때 (404) */
function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <StatusScreen
      kind="notFound"
      onAction={() =>
        transition('back', () => navigate('/', { replace: true }))
      }
    />
  )
}

export default NotFoundPage
