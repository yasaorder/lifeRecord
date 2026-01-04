import { useState } from 'react'

export function SetupView({ onSave }: { onSave: (birthDate: string, lifespan: number) => void }) {
  const [birthDate, setBirthDate] = useState('')
  const [lifespan, setLifespan] = useState(80)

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
        maxWidth: 420,
        textAlign: 'center'
      }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🌱</div>
        <h1 style={{ 
          fontSize: 24, 
          color: '#333', 
          marginBottom: 8,
          fontWeight: 600 
        }}>
          开启你的人生记录
        </h1>
        <p style={{ 
          color: '#666', 
          fontSize: 14, 
          lineHeight: 1.6,
          marginBottom: 32 
        }}>
          "人的一生大约有 4000 个星期。<br/>每一个格子，都是独一无二的时光。"
        </p>

        <div style={{ textAlign: 'left', marginBottom: 24 }}>
          <label style={{ 
            display: 'block', 
            fontSize: 14, 
            fontWeight: 500, 
            color: '#444', 
            marginBottom: 8 
          }}>
            你的出生日期
          </label>
          <input
            type="date"
            value={birthDate}
            onChange={e => setBirthDate(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 12,
              border: '1px solid #ddd',
              fontSize: 16,
              outline: 'none',
              background: '#f9f9f9',
              boxSizing: 'border-box',
              transition: 'border-color 0.2s'
            }}
          />
        </div>

        <div style={{ textAlign: 'left', marginBottom: 32 }}>
          <label style={{ 
            display: 'block', 
            fontSize: 14, 
            fontWeight: 500, 
            color: '#444', 
            marginBottom: 8 
          }}>
            预期寿命 (年)
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              type="range"
              min="1"
              max="120"
              value={lifespan}
              onChange={e => setLifespan(parseInt(e.target.value))}
              style={{ flex: 1, cursor: 'pointer' }}
            />
            <span style={{ 
              fontSize: 16, 
              fontWeight: 600, 
              color: '#2196f3',
              minWidth: 40,
              textAlign: 'right'
            }}>
              {lifespan}
            </span>
          </div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
            默认设置为 80 年，随时可调整心态
          </div>
        </div>

        <button
          onClick={() => onSave(birthDate, lifespan)}
          disabled={!birthDate}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: 12,
            border: 'none',
            background: birthDate ? '#333' : '#ccc',
            color: '#fff',
            fontSize: 16,
            fontWeight: 600,
            cursor: birthDate ? 'pointer' : 'not-allowed',
            transition: 'background 0.3s, transform 0.1s',
            boxShadow: birthDate ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
          }}
        >
          生成我的人生网格
        </button>
      </div>
    </div>
  )
}
