import assert from 'node:assert/strict'
import test, { beforeEach } from 'node:test'
import { api, ApiError, reissue, setAccessToken } from '../src/api/client.ts'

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
  if (path === '/api/auth/login') return reply(401, 'AUTH_401_4')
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
