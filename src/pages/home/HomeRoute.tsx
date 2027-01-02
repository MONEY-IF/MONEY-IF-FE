import { useNavigate } from 'react-router'
import { transition } from '../consult/transition'
import { mockHome } from './homeMock'
import HomePage, { type HomeLink } from './HomePage'

/** 홈에서 갈 수 있는 화면의 주소. 화면이 생길 때마다 한 줄씩 늘린다 */
const PATHS: Partial<Record<HomeLink, string>> = {
  consult: '/consult',
}

/** 앱의 첫 화면(`/`). 홈 API가 나오기 전까지는 가짜 데이터를 보여준다 */
function HomeRoute() {
  const navigate = useNavigate()

  return (
    <HomePage
      data={mockHome}
      onOpen={(to) => {
        const path = PATHS[to]
        if (path) transition('open', () => navigate(path))
      }}
    />
  )
}

export default HomeRoute
