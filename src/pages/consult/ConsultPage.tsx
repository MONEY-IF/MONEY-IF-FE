import { useNavigate } from 'react-router'
import NavMenu from '../../components/nav/NavMenu'
import Screen from '../../components/screen/Screen'
import AskStep from './AskStep'
import { moaImage } from './moaImages'
import './ConsultPage.css'

/** 소비 상담. 물어보기부터 판정 결과까지 한 화면에서 단계만 바뀐다 */
export default function ConsultPage() {
  const navigate = useNavigate()
  const moa = moaImage('header')

  return (
    <div className="consult">
      <Screen
        theme="yellow"
        title="소비 상담"
        subtitle="사기 전에 모아에게 물어봐!"
        mascot={moa && <img className="consult__moa" src={moa} alt="" />}
      >
        <main className="consult__steps">
          <AskStep onAsk={() => {}} />
        </main>
      </Screen>
      <NavMenu
        current="consult"
        // 꾸미기, 내 정보, 저축 기록은 화면이 생기면 연결한다
        onSelect={(tab) => tab === 'home' && navigate('/')}
        onRecord={() => {}}
      />
    </div>
  )
}
