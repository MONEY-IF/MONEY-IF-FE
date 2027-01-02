/** API 서버 주소. `.env`에 적는다 */
const BASE_URL = import.meta.env?.VITE_API_URL ?? ''

/** 서버 응답은 성공이든 실패든 이 모양이다 */
type ApiResponse<T> = {
  isSuccess: boolean
  code: string
  message: string
  data: T
}

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** 보낼 값. JSON으로 바꿔서 보낸다 */
  body?: unknown
}

/** 요청이 실패하면 던지는 오류 */
export class ApiError extends Error {
  /** HTTP 상태 번호. 서버에 닿지 못했으면 0 */
  readonly status: number
  /** 서버의 오류 코드 (예: 'AUTH_401_4'). 화면에서는 이 값으로 구분한다 */
  readonly code: string
  /** 오류와 같이 온 값 (예: 인증번호 재발송까지 남은 초) */
  readonly data: unknown

  constructor(status: number, code: string, message: string, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.data = data
  }
}

/** 브라우저 저장소에 남기면 훔쳐갈 수 있어서 메모리에만 둔다. 새로고침하면 재발급받는다 */
let accessToken: string | null = null

/** 로그인하면 받은 토큰을, 로그아웃하면 null을 넣는다 */
export function setAccessToken(token: string | null) {
  accessToken = token
}

let handleExpired = () => {}

/** 쓰는 중에 로그인이 풀렸을 때 할 일을 정한다. 앱에서 한 번만 정하면 된다 */
export function onLoginExpired(handler: () => void) {
  handleExpired = handler
}

async function send<T>(
  path: string,
  { method = 'GET', body }: ApiOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {}
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      // 리프레시 토큰은 쿠키로 오간다
      credentials: 'include',
    })
  } catch {
    throw new ApiError(0, 'NETWORK', '서버에 연결하지 못했습니다.')
  }

  if (response.status === 204) return undefined as T
  const result: ApiResponse<T> | null = await response.json().catch(() => null)
  if (!response.ok || !result)
    throw new ApiError(
      response.status,
      result?.code ?? 'UNKNOWN',
      result?.message ?? '서버 응답을 읽지 못했습니다.',
      result?.data,
    )
  return result.data
}

/** 로그인이 풀렸다고 알린다. 기다리는 동안 새로 로그인했으면 그 로그인은 풀지 않는다 */
function expire(usedToken: string | null) {
  if (!usedToken || accessToken !== usedToken) return
  setAccessToken(null)
  handleExpired()
}

/** 재발급하면 쿠키도 바뀐다. 탭 여러 개가 같이 보내면 늦은 쪽이 거절당해서 차례로 보낸다 */
async function requestReissue() {
  const request = () =>
    send<{ accessToken: string }>('/api/auth/reissue', { method: 'POST' })
  // https나 localhost가 아니면 locks가 없다. 그때는 그냥 보낸다
  const { accessToken } = await (navigator.locks?.request('reissue', request) ??
    request())
  return accessToken
}

let reissuing: Promise<void> | null = null

/**
 * 쿠키의 리프레시 토큰으로 액세스 토큰을 다시 받는다. 앱을 열 때 로그인을 이어가는 데도 쓴다.
 * 여러 곳에서 동시에 불러도 요청은 한 번만 간다.
 */
export function reissue(): Promise<void> {
  const usedToken = accessToken
  reissuing ??= requestReissue()
    .then((token) => {
      // 기다리는 동안 로그인하거나 로그아웃했으면 그대로 둔다
      if (accessToken === usedToken) setAccessToken(token)
    })
    .catch((error: ApiError) => {
      // 서버가 거절했을 때만 로그인이 풀린 것이다. 인터넷이나 서버 문제면 다음 요청에서 다시 해본다
      if (error.status >= 400 && error.status < 500) expire(usedToken)
      throw error
    })
    .finally(() => (reissuing = null))
  return reissuing
}

/** 토큰이 만료됐거나(AUTH_401_1) 없을 때(AUTH_401_5)만 재발급으로 풀 수 있다 */
const canReissue = (error: unknown) =>
  error instanceof ApiError &&
  (error.code === 'AUTH_401_1' || error.code === 'AUTH_401_5')

/** 위조됐거나 용도가 다른 토큰. 재발급하지 않고 다시 로그인해야 한다 */
const isRejected = (error: unknown) =>
  error instanceof ApiError &&
  ['AUTH_401_2', 'AUTH_401_3', 'GLOBAL_401'].includes(error.code)

/** API를 부르고 응답의 data를 돌려준다. 실패하면 ApiError를 던진다 */
export async function api<T>(path: string, options?: ApiOptions): Promise<T> {
  const usedToken = accessToken
  try {
    return await send<T>(path, options)
  } catch (error) {
    if (isRejected(error)) expire(usedToken)
    if (!canReissue(error)) throw error
    // 기다리는 동안 다른 요청이 이미 재발급받았으면 그 토큰으로 다시 보낸다
    if (accessToken === usedToken) await reissue()
    return send<T>(path, options)
  }
}
