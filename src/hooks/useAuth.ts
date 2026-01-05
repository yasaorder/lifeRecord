import { useState } from 'react'
import type { User } from '../types'

const LOCAL_USER: User = {
  id: 'local_user',
  username: '我',
  passwordHash: '',
  createdAt: Date.now()
}

export function useAuth() {
  const [user] = useState<User | null>(LOCAL_USER)
  const [loading] = useState(false)

  // 空实现，保持兼容性或供后续扩展
  async function login(username: string, passwordHash: string) {
    console.log('Login ignored in local mode', username)
  }

  async function register(username: string, passwordHash: string) {
    console.log('Register ignored in local mode', username)
  }

  function logout() {
    console.log('Logout ignored in local mode')
  }

  return { user, loading, login, register, logout }
}
