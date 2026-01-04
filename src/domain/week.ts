export const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export function calcWeekIndex(birthDate: Date, now: Date = new Date()): number {
  const diff = now.getTime() - birthDate.getTime()
  return Math.floor(diff / WEEK_MS)
}

export function getWeekDateRange(birthDate: Date, weekIndex: number): { start: Date, end: Date } {
  const startTime = birthDate.getTime() + weekIndex * WEEK_MS
  const endTime = startTime + WEEK_MS - 1
  return {
    start: new Date(startTime),
    end: new Date(endTime)
  }
}
