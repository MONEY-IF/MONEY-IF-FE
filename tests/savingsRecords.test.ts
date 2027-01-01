import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { createSavingsRecordsApi } from '../src/api/savingsRecords.ts'

const originalFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = originalFetch
})

test('미리보기와 저장은 인증 헤더와 서버 날짜 필드를 보낸다', async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = []
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init })
    return Response.json({ isSuccess: true, data: { recordId: 42 } })
  }
  const api = createSavingsRecordsApi(() => 'test-token')
  const input = { amount: '120000', date: '2026-12-30' }
  await api.preview(input)
  await api.create(input)
  assert.deepEqual(
    calls.map((call) => call.url),
    ['/api/savings/records/preview', '/api/savings/records'],
  )
  assert.deepEqual(JSON.parse(String(calls[0].init?.body)), {
    amount: 120000,
    savedOn: '2026-12-30',
  })
  assert.equal(
    (calls[0].init?.headers as Record<string, string>).Authorization,
    'Bearer test-token',
  )
})

test('취소 실패와 인증 누락은 성공으로 처리하지 않는다', async () => {
  globalThis.fetch = async () => new Response(null, { status: 403 })
  await assert.rejects(createSavingsRecordsApi(() => 'token').cancel(42))
  await assert.rejects(createSavingsRecordsApi(() => null).cancel(42))
})
