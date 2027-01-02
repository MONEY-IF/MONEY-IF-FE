import assert from 'node:assert/strict'
import test from 'node:test'
import { savingsAmountState, savingsProgress } from '../src/utils/savings.ts'

test('저축 금액의 빈 값, 0원과 상한을 구분한다', () => {
  assert.equal(savingsAmountState(''), 'empty')
  assert.equal(savingsAmountState('0'), 'zero')
  assert.equal(savingsAmountState('1'), 'valid')
  assert.equal(savingsAmountState('999999999'), 'valid')
  assert.equal(savingsAmountState('1000000000'), 'tooLarge')
  assert.equal(savingsAmountState('99999999999999999999'), 'tooLarge')
})

test('달성률은 목표 초과 시 100%로 제한한다', () => {
  assert.equal(savingsProgress(190000, 300000), 63)
  assert.equal(savingsProgress(300000, 300000), 100)
  assert.equal(savingsProgress(450000, 300000), 100)
  assert.equal(savingsProgress(0, 0), 0)
})
