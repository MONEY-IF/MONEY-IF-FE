# API 요청

서버에 요청할 때는 `fetch` 대신 `api()`를 씁니다. 서버 주소, 토큰, 쿠키, 오류 처리를 대신 해줍니다.

## 준비

`.env`에 서버 주소를 적습니다. 백엔드를 내 컴퓨터에서 켰다면 `VITE_API_URL=http://localhost:8080`입니다. 백엔드는 `localhost:5173`에서 온 요청만 받으니 `pnpm dev`를 기본 주소로 켭니다.

## 쓰는 법

```ts
import { api } from '../../api/client'

const finance = await api<Finance>('/api/finance')
await api('/api/finance/profile', { method: 'PATCH', body: { balance: 780000 } })
```

- 응답에서 `data`만 꺼내서 돌려줍니다. `isSuccess`는 따로 확인하지 않아도 됩니다.
- 액세스 토큰이 만료되면 재발급받아 한 번 다시 보냅니다. 재발급도 안 되거나 토큰이 잘못됐으면 「로그인이 만료됐어」 팝업이 뜹니다. 화면에서 할 일은 없습니다.
- 재발급은 탭이 여러 개여도 한 번에 하나씩만 나갑니다.

## 실패했을 때

`ApiError`를 던집니다. `message`는 서버 문구라 화면에 그대로 쓰지 말고, `code`로 구분해서 시안의 문구를 보여줍니다.

```ts
try {
  await api('/api/auth/login', { method: 'POST', body })
} catch (error) {
  if (error instanceof ApiError && error.code === 'AUTH_401_4') {
    // 이메일이나 비밀번호가 틀림
  }
}
```

| 값 | 뜻 |
| --- | --- |
| `status` | HTTP 상태 번호. 서버에 닿지 못했으면 `0` |
| `code` | 서버의 오류 코드. 서버에 닿지 못했으면 `NETWORK`, 응답을 읽지 못했으면 `UNKNOWN` |
| `data` | 오류와 같이 온 값 (예: 인증번호 재발송까지 남은 초) |

## 아직 없는 것

- 백엔드에 재발급 API가 아직 없습니다. 응답이 로그인과 같은 모양이라고 보고 만들었습니다
- 그래서 새로고침하면 로그인이 풀립니다. 로그인하지 않은 사람을 첫 소개로 보내는 것도 재발급 API가 나온 뒤에 합니다
