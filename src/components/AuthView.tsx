import { useState } from 'react'

export function AuthView({ onLogin, onRegister }: { 
  onLogin: (u: string, p: string) => Promise<void>, 
  onRegister: (u: string, p: string) => Promise<void> 
}) {
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit() {
    setError('')
    if (!username || !password) {
      setError('请输入用户名和密码')
      return
    }
    try {
      if (isLogin) {
        await onLogin(username, password)
      } else {
        await onRegister(username, password)
      }
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20
    }}>
      <div style={{
        background: '#fff',
        padding: '40px 32px',
        borderRadius: 24,
        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
        width: '100%',
        maxWidth: 360,
        textAlign: 'center'
      }}>
        <h1 style={{ fontSize: 24, marginBottom: 24, color: '#333' }}>
          {isLogin ? '欢迎回来' : '创建账户'}
        </h1>
        
        <input
          placeholder="用户名"
          value={username}
          onChange={e => setUsername(e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: 16,
            borderRadius: 8,
            border: '1px solid #ddd',
            boxSizing: 'border-box'
          }}
        />
        <input
          placeholder="密码"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: 24,
            borderRadius: 8,
            border: '1px solid #ddd',
            boxSizing: 'border-box'
          }}
        />

        {error && <div style={{ color: 'red', marginBottom: 16, fontSize: 14 }}>{error}</div>}

        <button
          onClick={handleSubmit}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: 8,
            border: 'none',
            background: '#333',
            color: '#fff',
            fontSize: 16,
            cursor: 'pointer',
            marginBottom: 16
          }}
        >
          {isLogin ? '登录' : '注册'}
        </button>

        <div 
          onClick={() => { setIsLogin(!isLogin); setError('') }}
          style={{ color: '#666', fontSize: 14, cursor: 'pointer', textDecoration: 'underline' }}
        >
          {isLogin ? '没有账户？去注册' : '已有账户？去登录'}
        </div>
      </div>
    </div>
  )
}
