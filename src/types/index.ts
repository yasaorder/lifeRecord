export type Emotion = 'happy' | 'neutral' | 'hard'

export interface User {
  id: string
  username: string
  passwordHash: string // 简单模拟，实际应加盐
  createdAt: number
}

export interface UserProfile {
  id: string // userId
  birthDate: string
  lifespan: number
}

export interface DayRecord {
  id: string // userId_date (YYYY-MM-DD)
  userId: string
  date: string // YYYY-MM-DD
  emotion?: Emotion
  title?: string
  note: string
  image?: Blob
  updatedAt: number
}

// 废弃但保留用于迁移
export interface WeekRecord {
  weekIndex: number
  emotion?: Emotion
  title?: string
  note: string
  image?: Blob
  updatedAt: number
}
