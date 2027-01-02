import assert from 'node:assert/strict'
import test from 'node:test'
import {
  fixedExpensesOf,
  incomesOf,
  monthlyTotal,
  plannedExpensesOf,
  withObject,
} from '../src/pages/finance/financeItems.ts'
import type { FinanceItem } from '../src/pages/finance/financeMock.ts'

test('이름 끝의 받침에 맞춰 을과 를을 붙인다', () => {
  assert.equal(withObject('음악 구독'), '음악 구독을')
  assert.equal(withObject('월세'), '월세를')
  assert.equal(withObject('OTT'), 'OTT를')
})

test('수입, 고정지출, 예정지출로 나누고 합계에는 매달 반복되는 것만 넣는다', () => {
  const item = { icon: 'bill', name: '이름', amount: 10_000 } as const
  const items: FinanceItem[] = [
    { ...item, id: 1, direction: 'in', day: 10 },
    { ...item, id: 2, direction: 'in', date: '2026-12-01' },
    { ...item, id: 3, direction: 'out', day: 25 },
    { ...item, id: 4, direction: 'out', date: '2026-12-20' },
  ]
  const ids = (list: FinanceItem[]) => list.map(({ id }) => id)
  assert.deepEqual(ids(incomesOf(items)), [1, 2])
  assert.deepEqual(ids(fixedExpensesOf(items)), [3])
  assert.deepEqual(ids(plannedExpensesOf(items)), [4])
  assert.equal(monthlyTotal(incomesOf(items)), 10_000)
})
