# 금액과 날짜 입력

저축 기록 화면의 금액과 실제 저축 날짜를 입력합니다. 금액은 숫자 문자열로 주고받으므로 큰 값도 정밀도를 잃지 않습니다.

```tsx
import { isDateInRange, savingsDateRange } from '../../utils/input'

const range = savingsDateRange(period.periodStartDate, period.periodEndDate, today)

// range가 null이면 기록 가능한 날짜가 없으므로 날짜 입력을 표시하지 않는다.
if (!range) return null

// 브라우저에서 직접 입력한 날짜도 저장 전 반드시 검사한다.
const canSubmit = isDateInRange(date, range)

<AmountDateInput
  amount={amount}
  onAmountChange={setAmount}
  date={date}
  onDateChange={setDate}
  minDate={range.min}
  maxDate={range.max}
  today={today}
/>
```

날짜는 `YYYY-MM-DD` 형식입니다. 홈 조회 또는 정산 대상 조회의 `periodStartDate`부터 `periodEndDate`와 오늘 중 빠른 날짜까지 선택합니다. `today`는 호출 화면이 서비스 기준 날짜로 제공합니다. 날짜를 키보드로 입력하면 브라우저의 `min`·`max` 밖 값도 `onDateChange`로 전달될 수 있으므로, 호출 화면에서 `isDateInRange(date, range)`로 저장을 막고 오류를 안내해야 합니다. 잘못된 기간이나 아직 시작되지 않은 기간에는 `savingsDateRange`가 `null`을 반환합니다. 미래 날짜·기록 가능 기간·정산 완료 여부의 최종 검증과 기록 저장은 서버에서 수행합니다. `error`는 입력 오류 안내, `disabled`는 입력 중지에 사용합니다.

미리보기: `pnpm dev` 후 `/examples/amount-date-preview.html`
