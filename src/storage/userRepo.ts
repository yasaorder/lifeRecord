import { getDb } from './db'
import type { User } from '../types'

export async function registerUser(username: string, passwordHash: string): Promise<User> {
  const db = await getDb()
  const existing = await db.getFromIndex('users', 'username', username)
  if (existing) {
    throw new Error('Username already exists')
  }
  const user: User = {
    id: crypto.randomUUID(),
    username,
    passwordHash,
    createdAt: Date.now()
  }
  await db.put('users', user)
  return user
}

export async function loginUser(username: string, passwordHash: string): Promise<User> {
  const db = await getDb()
  const user = await db.getFromIndex('users', 'username', username)
  if (!user || user.passwordHash !== passwordHash) {
    throw new Error('Invalid username or password')
  }
  return user
}

export async function getUser(id: string): Promise<User | undefined> {
  const db = await getDb()
  return db.get('users', id)
}
