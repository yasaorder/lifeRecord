import { describe, expect, it } from 'vitest'
import { calcWeekIndex, WEEK_MS } from '../week'

describe('calcWeekIndex', () => {
  it('出生当周为 0', () => {
    const d = new Date('2000-01-01')
    expect(calcWeekIndex(d, new Date('2000-01-01'))).toBe(0)
  })
  it('一周后为 1', () => {
    const d = new Date('2000-01-01')
    expect(calcWeekIndex(d, new Date(d.getTime() + WEEK_MS))).toBe(1)
  })
})
