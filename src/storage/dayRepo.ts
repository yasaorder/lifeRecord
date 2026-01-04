import type { DayRecord } from '../types'
import { getDb } from './db'

export async function saveDay(record: DayRecord): Promise<void> {
  const db = await getDb()
  await db.put('days', record)
}

export async function getDay(userId: string, date: string): Promise<DayRecord | undefined> {
  const db = await getDb()
  const id = `${userId}_${date}`
  return db.get('days', id)
}

export async function getDays(userId: string): Promise<DayRecord[]> {
  const db = await getDb()
  return db.getAllFromIndex('days', 'userId', userId)
}

export async function getDaysByRange(userId: string, start: string, end: string): Promise<DayRecord[]> {
  // 由于 IndexedDB range 限制，这里简单实现：获取所有该用户的记录并在内存过滤
  // 优化方案：使用 userId_date 复合索引进行 range query (需要构造复合 key range)
  // 但 idb 库对复合索引 range 支持需要构造 IDBKeyRange.bound([userId, start], [userId, end])
  const db = await getDb()
  const range = IDBKeyRange.bound([userId, start], [userId, end])
  return db.getAllFromIndex('days', 'userId_date', range)
}
