import { openDB, IDBPDatabase } from 'idb'
import type { UserProfile, WeekRecord, User, DayRecord } from '../types'

export type DBSchema = {
  users: User
  profile: UserProfile
  days: DayRecord
  weeks: WeekRecord // Legacy
}

let dbPromise: Promise<IDBPDatabase<any>> | null = null

export function getDb() {
  if (!dbPromise) {
    dbPromise = openDB('life-record', 2, {
      upgrade(db, oldVersion, newVersion, transaction) {
        if (!db.objectStoreNames.contains('profile')) {
          db.createObjectStore('profile', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('weeks')) {
          db.createObjectStore('weeks', { keyPath: 'weekIndex' })
        }
        // V2
        if (!db.objectStoreNames.contains('users')) {
          const store = db.createObjectStore('users', { keyPath: 'id' })
          store.createIndex('username', 'username', { unique: true })
        }
        if (!db.objectStoreNames.contains('days')) {
          const store = db.createObjectStore('days', { keyPath: 'id' })
          store.createIndex('userId', 'userId', { unique: false })
          store.createIndex('date', 'date', { unique: false })
          store.createIndex('userId_date', ['userId', 'date'], { unique: true })
        }
      }
    })
  }
  return dbPromise
}
