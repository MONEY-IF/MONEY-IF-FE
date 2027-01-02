import { useState } from 'react'
import RoomScreen from '../../components/room-screen/RoomScreen'
import TermsForm, { type TermId, type TermsAgreement } from './TermsForm'
import UnderAgeDialog from './UnderAgeDialog'

type TermsPageProps = {
  /** 저장하는 동안 true */
  saving?: boolean
  /** 필수 약관에 모두 동의했을 때. 저장하고 다음 화면(모아 만나기)으로 간다 */
  onAgree?: (agreement: TermsAgreement) => void
  /** 만 14세 안내에서 [처음으로]를 눌렀을 때. 첫 소개 화면으로 간다 */
  onRestart?: () => void
  /** [보기]를 눌렀을 때. 그 약관의 전문을 연다 */
  onOpenDetail?: (id: TermId) => void
}

/** 약관 동의 (1-3). 카카오나 이메일로 처음 가입하면 나온다 */
function TermsPage({
  saving,
  onAgree,
  onRestart,
  onOpenDetail,
}: TermsPageProps) {
  const [isUnderAge, setIsUnderAge] = useState(false)

  return (
    <RoomScreen
      title="약관 동의"
      step={1}
      line={'시작하기 전에\n이것만 확인해 줘'}
    >
      <TermsForm
        saving={saving}
        onOpenDetail={onOpenDetail}
        onSubmit={(agreement) => {
          if (agreement.AGE_14) onAgree?.(agreement)
          else setIsUnderAge(true)
        }}
      />
      <UnderAgeDialog
        open={isUnderAge}
        onRestart={() => {
          setIsUnderAge(false)
          onRestart?.()
        }}
        onClose={() => setIsUnderAge(false)}
      />
    </RoomScreen>
  )
}

export default TermsPage
