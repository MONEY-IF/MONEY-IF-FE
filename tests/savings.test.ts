import assert from 'node:assert/strict'
import test from 'node:test'
import { savingsProgress } from '../src/utils/savings.ts'

test('달성률은 목표 초과 시 100%로 제한한다', () => {
  assert.equal(savingsProgress(190000, 300000), 63)
  assert.equal(savingsProgress(300000, 300000), 100)
  assert.equal(savingsProgress(450000, 300000), 100)
  assert.equal(savingsProgress(0, 0), 0)
})
