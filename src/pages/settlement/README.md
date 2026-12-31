# 지난 기간 기록 확인

`PendingSettlementDialog`는 서버에서 조회한 직전 기간의 표시 이름, 종료일과 저축 합계를 표시한다. 팝업 바깥과 Escape로 닫히지 않으며, 두 버튼은 각각 `onAddRecord`, `onSettle`에 사용자 선택을 전달한다. `busy` 동안에는 두 버튼을 잠근다.

`onAddRecord`는 직전 기간으로 날짜를 제한한 저축 기록 화면에 연결해야 한다. 돌아왔을 때 합계를 서버에서 다시 조회한다. `onSettle`은 실제 정산 API에 연결하고 성공한 서버 결과만 결과 화면에 전달해야 한다. 현재 API 연결과 정산 결과 화면은 포함하지 않는다.

독립 미리보기: `pnpm dev` 후 `/examples/settlement-preview.html`. 미리보기 값은 테스트용이며 실제 정산을 수행하지 않는다.
