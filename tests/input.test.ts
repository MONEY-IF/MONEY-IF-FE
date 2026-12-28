import assert from 'node:assert/strict'
import test from 'node:test'
import {
  amountDigits,
  formatAmountInput,
  isCalendarDate,
  isDateInRange,
  savingsDateRange,
} from '../src/utils/input.ts'

test('금액을 정밀도 손실 없이 입력하고 표시한다', () => {
  assert.equal(amountDigits('00,123원'), '123')
  assert.equal(amountDigits('000'), '0')
  assert.equal(
    formatAmountInput('12345678901234567890'),
    '12,345,678,901,234,567,890',
  )
  assert.equal(formatAmountInput(''), '')
})

test('저축일 종료일과 오늘 중 빠른 날까지만 기록한다', () => {
  assert.deepEqual(savingsDateRange('2026-12-26', '2027-01-25', '2027-01-10'), {
    min: '2026-12-26',
    max: '2027-01-10',
  })
  assert.deepEqual(savingsDateRange('2026-12-26', '2027-01-25', '2027-01-30'), {
    min: '2026-12-26',
    max: '2027-01-25',
  })
  assert.equal(savingsDateRange('2026-12-26', '2027-01-25', '2026-12-25'), null)
  assert.equal(savingsDateRange('2026-12-26', 'bad', '2027-01-10'), null)
})

test('윤년과 실제 달력 날짜를 확인한다', () => {
  assert.equal(isCalendarDate('2028-02-29'), true)
  assert.equal(isCalendarDate('2027-02-29'), false)
  assert.equal(isCalendarDate('2100-02-29'), false)
  assert.equal(isCalendarDate('2027-04-31'), false)
  assert.equal(isCalendarDate('2027-2-01'), false)
})

test('서버가 정한 저축 기간의 양 끝 날짜를 포함한다', () => {
  const range = { min: '2026-12-26', max: '2027-01-25' }
  assert.equal(isDateInRange('2026-12-26', range), true)
  assert.equal(isDateInRange('2027-01-25', range), true)
  assert.equal(isDateInRange('2026-12-25', range), false)
  assert.equal(isDateInRange('2027-01-26', range), false)
  assert.equal(isDateInRange('2027-01-01', { min: 'invalid' }), false)
})
