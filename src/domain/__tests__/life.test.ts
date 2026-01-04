import { describe, expect, it } from 'vitest'
import { calcLifeProgress, totalWeeks } from '../life'

describe('life progress', () => {
  it('totalWeeks 100 年为 5200', () => {
    expect(totalWeeks(100)).toBe(5200)
  })
  it('小时映射在 0-24 之间', () => {
    const b = new Date('2000-01-01')
    const p = calcLifeProgress(b, 100)
    expect(p.currentHour).toBeGreaterThanOrEqual(0)
    expect(p.currentHour).toBeLessThanOrEqual(24)
  })
})
