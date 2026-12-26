# 공통 버튼과 카드

디자인 확정 전 기본 구조입니다. 버튼 스타일은 와이어프레임의 공통 부품을 참고한 임시 값이며, 색상과 폰트, 크기와 모양은 공통 디자인을 받은 뒤 조정합니다.

```tsx
import { Button } from './Button'
import { Card } from './Card'

<Card className="savings-card">
  <p>저축 기록</p>
  <Button onClick={openSavings} fullWidth>기록하기</Button>
</Card>
```

- `Button`은 기본적으로 `type="button"`입니다. 폼 제출이 필요한 경우 `type="submit"`을 지정합니다. `disabled`, `onClick`, `aria-pressed`, `className` 등 일반 버튼 속성을 사용할 수 있습니다.
- 버튼의 `variant`는 `primary`(기본), `secondary`, `danger`이며, `fullWidth`를 지정하면 부모 너비를 채웁니다.
- `loading`은 버튼을 비활성화하고 로딩 표시와 `aria-busy`를 추가합니다. 중복 요청 방지는 요청 로직에서도 처리하고, 결과와 오류는 화면에서 안내합니다.
- `Card`는 내용을 담는 `div`입니다. `className` 등 일반 `div` 속성을 전달할 수 있습니다. 이동이나 실행이 필요한 경우 내부에 링크나 버튼을 사용합니다.
- 카드의 배경·테두리·패딩은 임시 기본값입니다. 카드 내용과 상호작용은 사용하는 화면에서 정합니다.
- 색상과 카드 간격 등은 `common.css`의 CSS 변수로 바꿀 수 있습니다. 현재 변수와 값은 확정된 디자인 토큰이 아닙니다.

## 미리보기와 검증

프로젝트 루트에서 `pnpm dev` 실행 후 다음 경로를 확인합니다.

- `/examples/common-preview.html`: 공통 카드, 버튼 클릭·선택·비활성화·로딩 동작
- `/examples/figma-buttons.html`: 와이어프레임 기준 기본·보조·비활성화·경고 버튼

`pnpm lint`, `pnpm format:check`, `pnpm build`로 검사합니다. 미리보기 TypeScript도 앱 타입 검사에 포함됩니다. 미리보기는 개발용 페이지이며 서비스 라우트가 아닙니다.
