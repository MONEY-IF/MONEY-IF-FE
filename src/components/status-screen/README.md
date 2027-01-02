# 전체 화면 안내 (`StatusScreen`)

불러오는 중, 오류, 404, 서버 점검을 화면 전체로 알립니다. 기준: Figma UI 「13 공통 화면」

```tsx
<StatusScreen kind="offline" onAction={() => refetch()} />
```

| `kind` | 언제 | 버튼 |
| --- | --- | --- |
| `loading` | 불러오는 중 | 없음 |
| `slow` | 불러오는 데 오래 걸릴 때 | 없음 |
| `failed` | 불러오지 못했을 때 | 다시 시도 |
| `retrying` | 다시 시도를 누른 뒤 | 눌리지 않음 |
| `offline` | 인터넷이 끊겼을 때 | 다시 시도 |
| `server` | 서버에 문제가 있을 때 | 다시 시도 |
| `notFound` | 없는 주소 (`App.tsx`에 연결돼 있음) | 모아의 집으로 |
| `maintenance` | 서버 점검 중 | 다시 시도 |

- 같은 자리에서 `kind`만 바꾸면 방과 모아는 그대로 있고 글만 부드럽게 바뀝니다.
- 점검 시간은 `detail`로 바꿉니다. 예: `detail="새벽 1시부터 3시까지 점검해"`
- `stage`에 모아의 성장 단계를 넣습니다. 모르면 꼬마로 나옵니다.
- PC 배치는 `notFound`와 `maintenance`에만 있습니다. 나머지는 PC에서 홈 오른쪽 칸에 들어가는 시안이라, 지금은 휴대폰 모양으로 가운데에 나옵니다.

미리보기: `pnpm dev`를 켜고 `/examples/status-preview.html`
