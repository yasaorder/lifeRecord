import { useState, useEffect } from 'react'
import type { User } from '../types'
import { loginUser, registerUser, getUser } from '../storage/userRepo'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedId = localStorage.getItem('userId')
    if (storedId) {
      getUser(storedId).then(u => {
        if (u) setUser(u)
        setLoading(false)
      })
    } else {
      setLoading(false)
    }
  }, [])

  async function login(username: string, passwordHash: string) {
    const u = await loginUser(username, passwordHash)
    setUser(u)
    localStorage.setItem('userId', u.id)
  }

  async function register(username: string, passwordHash: string) {
    const u = await registerUser(username, passwordHash)
    setUser(u)
    localStorage.setItem('userId', u.id)
  }

  function logout() {
    setUser(null)
    localStorage.removeItem('userId')
  }

  return { user, loading, login, register, logout }
}
