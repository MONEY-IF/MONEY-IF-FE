import assert from 'node:assert/strict'
import test, { beforeEach } from 'node:test'
import {
  api,
  ApiError,
  onLoginExpired,
  reissue,
  setAccessToken,
} from '../src/api/client.ts'
import { login } from '../src/pages/auth/login.ts'

/** 가짜 서버. 지금 쓸 수 있는 토큰과 받은 요청을 기억한다 */
let valid = 'new'
let canRefresh = true
let calls: string[] = []

const reply = (status: number, code: string, data: unknown = null) =>
  new Response(
    JSON.stringify({ isSuccess: status < 400, code, message: '', data }),
    { status },
  )

globalThis.fetch = async (input, init) => {
  const path = String(input)
  const token = new Headers(init?.headers).get('Authorization')
  calls.push(path)
  assert.equal(init?.credentials, 'include')
  await new Promise((resolve) => setTimeout(resolve, 5))
  if (path === '/offline') throw new TypeError('Failed to fetch')
  if (path === '/html') return new Response('<html>', { status: 200 })
  if (path === '/empty') return new Response(null, { status: 204 })
  if (path.startsWith('/401/')) return reply(401, path.slice(5))
  if (path === '/api/auth/login') {
    const { email } = JSON.parse(String(init?.body))
    if (email === 'ok') return reply(200, 'GLOBAL_200', { accessToken: valid })
    if (email === 'kakao') return reply(401, 'AUTH_401_6')
    if (email === 'bad') return reply(400, 'GLOBAL_400')
    if (email === 'down') return reply(500, 'GLOBAL_500')
    if (email === 'off') throw new TypeError('Failed to fetch')
    return reply(401, 'AUTH_401_4')
  }
  if (path === '/api/auth/reissue')
    return canRefresh
      ? reply(200, 'GLOBAL_200', { accessToken: valid })
      : reply(401, 'AUTH_401_2')
  if (!token) return reply(401, 'AUTH_401_5')
  if (token !== `Bearer ${valid}`) return reply(401, 'AUTH_401_1')
  return reply(200, 'GLOBAL_200', { path, sent: init?.body ?? null })
}

const reissues = () => calls.filter((c) => c === '/api/auth/reissue').length
const fails = (code: string, status: number) => (error: unknown) =>
  error instanceof ApiError && error.code === code && error.status === status

beforeEach(() => {
  valid = 'new'
  canRefresh = true
  calls = []
  setAccessToken('new')
})

test('data만 돌려주고 body는 JSON으로 보낸다', async () => {
  assert.deepEqual(await api('/a', { method: 'POST', body: { won: 1 } }), {
    path: '/a',
    sent: '{"won":1}',
  })
  assert.equal(await api('/empty'), undefined)
})

test('만료된 요청이 여러 개여도 재발급은 한 번만 하고 모두 다시 보낸다', async () => {
  setAccessToken('old')
  const results = await Promise.all(
    ['/a', '/b', '/c'].map((path) => api<{ path: string }>(path)),
  )
  assert.deepEqual(
    results.map((r) => r.path),
    ['/a', '/b', '/c'],
  )
  assert.equal(reissues(), 1)
})

test('새로고침해서 토큰이 없어도 재발급받아 이어간다', async () => {
  setAccessToken(null)
  await api('/a')
  await reissue()
  assert.equal(reissues(), 2)
})

test('재발급도 안 되면 오류를 던지고 반복하지 않는다', async () => {
  setAccessToken('old')
  canRefresh = false
  await assert.rejects(api('/a'), fails('AUTH_401_2', 401))
  assert.deepEqual(calls, ['/a', '/api/auth/reissue'])
})

test('재발급받은 토큰도 거절되면 한 번만 다시 보내고 끝낸다', async () => {
  setAccessToken('old')
  const fetchOnce = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const response = await fetchOnce(input, init)
    if (String(input) === '/api/auth/reissue') valid = 'newer'
    return response
  }
  await assert.rejects(api('/a'), fails('AUTH_401_1', 401))
  globalThis.fetch = fetchOnce
  assert.deepEqual(calls, ['/a', '/api/auth/reissue', '/a'])
})

test('비밀번호가 틀렸을 때는 재발급하지 않는다', async () => {
  await assert.rejects(
    api('/api/auth/login', { method: 'POST', body: {} }),
    fails('AUTH_401_4', 401),
  )
  assert.equal(reissues(), 0)
})

test('인터넷이 끊기거나 응답이 이상하면 구분되는 오류를 던진다', async () => {
  await assert.rejects(api('/offline'), fails('NETWORK', 0))
  await assert.rejects(api('/html'), fails('UNKNOWN', 200))
})

test('로그인 결과를 나누고, 성공하면 받은 토큰을 쓴다', async () => {
  setAccessToken(null)
  for (const [email, result] of [
    ['wrong', 'wrong'],
    ['bad', 'wrong'],
    ['kakao', 'kakao'],
    ['off', 'offline'],
    ['down', 'server'],
    ['ok', 'ok'],
  ])
    assert.equal(await login(email, 'pw'), result)
  await api('/a')
  assert.equal(reissues(), 0)
})

test('쓰는 중에 로그인이 풀리면 한 번만 알린다', async () => {
  let expired = 0
  onLoginExpired(() => expired++)
  canRefresh = false
  setAccessToken('old')
  await Promise.allSettled([api('/a'), api('/b')])
  assert.equal(expired, 1)
  // 로그인한 적이 없으면 알리지 않는다
  await assert.rejects(api('/a'))
  assert.equal(expired, 1)
})

// Node 22에는 navigator.locks가 없다
const noLocks = { skip: !navigator.locks }
test('다른 탭이 재발급하는 동안에는 기다렸다가 보낸다', noLocks, async () => {
  let finish = () => {}
  const otherTab = navigator.locks.request(
    'reissue',
    () => new Promise<void>((resolve) => (finish = resolve)),
  )
  const mine = reissue()
  await new Promise((resolve) => setTimeout(resolve, 20))
  assert.equal(reissues(), 0)
  finish()
  await Promise.all([otherTab, mine])
  assert.equal(reissues(), 1)
})

test('재발급으로 풀 수 없는 401이면 바로 로그인이 풀렸다고 알린다', async () => {
  let expired = 0
  onLoginExpired(() => expired++)
  for (const code of ['AUTH_401_2', 'AUTH_401_3', 'GLOBAL_401']) {
    setAccessToken('new')
    expired = 0
    await Promise.allSettled([api(`/401/${code}`), api(`/401/${code}`)])
    assert.equal(expired, 1, code)
  }
  assert.equal(reissues(), 0)
  // 로그인 화면에서 틀린 것은 로그인이 풀린 게 아니다
  setAccessToken('new')
  await login('wrong', 'pw')
  await login('kakao', 'pw')
  assert.equal(expired, 1)
})

test('재발급이 늦게 실패해도 그사이 새로 한 로그인은 풀지 않는다', async () => {
  let expired = 0
  onLoginExpired(() => expired++)
  for (const before of [null, 'old']) {
    setAccessToken(before)
    canRefresh = false
    const late = reissue()
    setAccessToken('new')
    await assert.rejects(late)
    assert.equal(expired, 0, `${before}`)
    calls = []
    await api('/a')
    assert.deepEqual(calls, ['/a'])
  }
})

test('재발급을 기다리는 동안 로그인하거나 로그아웃했으면 그대로 둔다', async () => {
  for (const after of ['login', null]) {
    valid = 'reissued'
    setAccessToken('old')
    const waiting = reissue()
    setAccessToken(after)
    await waiting
    valid = 'login'
    calls = []
    await api('/a')
    // 로그인했으면 그 토큰을 쓰고, 로그아웃했으면 토큰 없이 보낸다
    assert.equal(reissues(), after ? 0 : 1)
  }
})
