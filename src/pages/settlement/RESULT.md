# 정산 결과 시트

`SettlementResult`는 호출자가 제공한 기간별 금액, 지킴률, 경험치, 도토리와 상태 변화를 표시한다. 금액과 보상·상태를 계산하거나 정산을 실행하지 않는다. 서버 응답이 확정되면 응답을 화면 데이터로 변환하고, `onNext`와 `onRecovery`를 실제 화면에 연결한다. `missedPeriods`가 2 이상일 때 밀린 정산 안내를 표시하며, 누적 경험치·도토리와 최초/최종 상태는 서버가 제공해야 한다.

독립 미리보기: `pnpm dev` 후 `/examples/settlement-result-preview.html`. 모든 값은 예시다.
