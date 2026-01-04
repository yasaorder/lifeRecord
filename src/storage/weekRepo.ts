import type { WeekRecord } from '../types'
import { getDb } from './db'

export async function saveWeek(record: WeekRecord): Promise<void> {
  const db = await getDb()
  await db.put('weeks', record)
}

export async function getWeek(weekIndex: number): Promise<WeekRecord | undefined> {
  const db = await getDb()
  return db.get('weeks', weekIndex)
}

export async function getAllWeeks(): Promise<WeekRecord[]> {
  const db = await getDb()
  const tx = db.transaction('weeks')
  const store = tx.store
  const result: WeekRecord[] = []
  let cursor = await store.openCursor()
  while (cursor) {
    result.push(cursor.value as WeekRecord)
    cursor = await cursor.continue()
  }
  return result
}
