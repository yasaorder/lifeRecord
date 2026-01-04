import { WEEK_MS } from './week'

export function totalWeeks(lifespan: number): number {
  return lifespan * 52
}

export function calcLifeProgress(birthDate: Date, lifespan: number = 100) {
  const now = new Date()
  const livedWeeks = Math.floor((now.getTime() - birthDate.getTime()) / WEEK_MS)
  const currentHour = Math.floor((livedWeeks / totalWeeks(lifespan)) * 24)
  return { livedWeeks, currentHour }
}
