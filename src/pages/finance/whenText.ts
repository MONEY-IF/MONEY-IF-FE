import { monthDay } from '../consult/dates'
import type { FinanceItem } from './financeMock'

/** 매달 10일, 12월 20일 */
export const whenText = (item: FinanceItem) =>
  'day' in item ? `매달 ${item.day}일` : monthDay(item.date)
