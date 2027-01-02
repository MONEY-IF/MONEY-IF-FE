import { useState } from 'react'
import arrow from '../../assets/terms/arrow.svg'
import Button from '../../components/common/Button'
import './TermsForm.css'

/** 서버가 쓰는 약관 이름: 만 14세 이상, 서비스 이용약관, 개인정보 수집·이용, 알림·이메일 받기 */
export type TermId = 'AGE_14' | 'SERVICE' | 'PRIVACY' | 'NOTIFICATION'

/** 약관마다 체크했으면 true */
export type TermsAgreement = Record<TermId, boolean>

type Term = {
  id: TermId
  name: string
  required: boolean
  /** 전문이 따로 있으면 [보기]를 붙인다 */
  hasDetail?: boolean
}

const TERMS: Term[] = [
  { id: 'AGE_14', name: '만 14세 이상이야', required: true },
  { id: 'SERVICE', name: '서비스 이용약관', required: true, hasDetail: true },
  {
    id: 'PRIVACY',
    name: '개인정보 수집·이용',
    required: true,
    hasDetail: true,
  },
  { id: 'NOTIFICATION', name: '알림·이메일 받기', required: false },
]

const allSetTo = (checked: boolean): TermsAgreement => ({
  AGE_14: checked,
  SERVICE: checked,
  PRIVACY: checked,
  NOTIFICATION: checked,
})

type TermsFormProps = {
  /** 저장하는 동안 true. 버튼을 두 번 누르거나 체크를 바꾸지 못하게 막는다 */
  saving?: boolean
  /** [보기]를 눌렀을 때. 그 약관의 전문을 연다 */
  onOpenDetail?: (id: TermId) => void
  /**
   * [동의하고 시작]을 눌렀을 때. 이용약관과 개인정보만 체크해도 눌리므로,
   * 만 14세(AGE_14)가 false면 가입 대신 안내 팝업을 띄워야 한다
   */
  onSubmit?: (agreement: TermsAgreement) => void
}

/** 약관 동의 화면의 내용. 전체 동의와 약관 네 개, [동의하고 시작] 버튼 */
function TermsForm({ saving = false, onOpenDetail, onSubmit }: TermsFormProps) {
  const [agreement, setAgreement] = useState(() => allSetTo(false))
  const allChecked = TERMS.every(({ id }) => agreement[id])

  return (
    <div className="terms">
      <label className="terms__all">
        <input
          type="checkbox"
          className="terms__check"
          checked={allChecked}
          disabled={saving}
          onChange={() => setAgreement(allSetTo(!allChecked))}
        />
        <span className="terms__all-text">전체 동의</span>
      </label>

      <ul className="terms__list">
        {TERMS.map(({ id, name, required, hasDetail }) => (
          <li key={id} className="terms__item">
            <label className="terms__label">
              <input
                type="checkbox"
                className="terms__check"
                checked={agreement[id]}
                disabled={saving}
                onChange={() =>
                  setAgreement((prev) => ({ ...prev, [id]: !prev[id] }))
                }
              />
              <span
                className={required ? 'terms__kind' : 'terms__kind--optional'}
              >
                {required ? '필수' : '선택'}
              </span>
              {name}
            </label>
            {hasDetail && (
              <button
                type="button"
                className="terms__detail"
                aria-label={`${name} 전문 보기`}
                onClick={() => onOpenDetail?.(id)}
              >
                보기
                <img src={arrow} alt="" />
              </button>
            )}
          </li>
        ))}
      </ul>

      <Button
        className="terms__submit"
        fullWidth
        loading={saving}
        disabled={!agreement.SERVICE || !agreement.PRIVACY}
        onClick={() => onSubmit?.(agreement)}
      >
        동의하고 시작
      </Button>
    </div>
  )
}

export default TermsForm
