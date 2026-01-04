import type { UserProfile } from '../types'
import { getDb } from './db'

export async function getProfile(): Promise<UserProfile | undefined> {
  const db = await getDb()
  return db.get('profile', 'default')
}

export async function saveProfile(profile: Omit<UserProfile, 'id'>): Promise<void> {
  const db = await getDb()
  await db.put('profile', { ...profile, id: 'default' })
}
