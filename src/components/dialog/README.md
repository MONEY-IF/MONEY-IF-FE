# 공통 팝업

브라우저의 모달 dialog를 사용한 기본 동작입니다. 스타일은 임시입니다.

```tsx
import Dialog from './Dialog'

<Dialog open={open} title="저축 기록" onClose={() => setOpen(false)}>
  <button type="button" onClick={() => setOpen(false)}>닫기</button>
</Dialog>
```

`open`과 `onClose`는 사용하는 화면이 관리합니다. `closeOnBackdrop` 기본값은 `false`, `closeOnEscape` 기본값은 `true`입니다. 닫기 요청을 받아도 `open`을 변경하지 않으면 열린 상태를 유지합니다. 화면에는 반드시 사용자가 조작할 수 있는 닫기 또는 완료 수단을 넣어야 합니다.

미리보기: `pnpm dev` 실행 후 `/examples/dialog-preview.html`.

- 저축 기록(2-2): 노션 화면별 요소 기준 바깥을 눌러 닫을 수 있습니다. `closeOnBackdrop`을 지정합니다.
- 지난달 기록 확인(2-19): 노션 기준 바깥을 눌러도 닫히지 않습니다. `closeOnBackdrop`을 지정하지 않습니다.
- Escape 허용 여부는 화면별로 정합니다. 예시의 정산 팝업에서 Escape를 막은 것은 동작 확인용이며, 정책 확정은 아닙니다.

최종 디자인과 실제 화면 연결은 추후 진행합니다.
