import { useMemo } from 'react'

export function StatsView({
  livedWeeks,
  totalWeeks,
  onClose
}: {
  livedWeeks: number
  totalWeeks: number
  onClose: () => void
}) {
  const stats = useMemo(() => {
    const days = livedWeeks * 7
    const years = (days / 365).toFixed(1)
    const sleepHours = days * 8 // 假设每天睡眠 8 小时
    const sleepYears = (sleepHours / 24 / 365).toFixed(1)
    const percentage = ((livedWeeks / totalWeeks) * 100).toFixed(2)
    
    return { days, years, sleepHours, sleepYears, percentage }
  }, [livedWeeks, totalWeeks])

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: '#fff',
      zIndex: 200,
      display: 'flex',
      flexDirection: 'column',
      padding: 32,
      overflow: 'auto'
    }}>
      <div style={{ maxWidth: 600, margin: '0 auto', width: '100%' }}>
        <button 
          onClick={onClose}
          style={{
            marginBottom: 32,
            padding: '8px 16px',
            border: 'none',
            background: '#f5f5f5',
            borderRadius: 20,
            cursor: 'pointer',
            fontSize: 14
          }}
        >
          ← 返回网格
        </button>

        <h1 style={{ fontSize: 32, fontWeight: 300, marginBottom: 48 }}>你的人生统计</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 48 }}>
          <StatCard label="已过天数" value={stats.days.toLocaleString()} unit="天" />
          <StatCard label="已过周数" value={livedWeeks.toLocaleString()} unit="周" />
          <StatCard label="已过年数" value={stats.years} unit="年" />
          <StatCard label="人生进度" value={stats.percentage} unit="%" highlight />
        </div>

        <div style={{ 
          background: '#f9f9f9', 
          padding: 24, 
          borderRadius: 16,
          marginBottom: 32
        }}>
          <h3 style={{ margin: '0 0 16px 0', fontWeight: 500 }}>睡眠时间估算</h3>
          <div style={{ fontSize: 14, color: '#666', lineHeight: 1.6 }}>
            假设每天睡眠 8 小时，你已经在睡梦中度过了：
          </div>
          <div style={{ fontSize: 24, fontWeight: 500, marginTop: 8 }}>
            {stats.sleepHours.toLocaleString()} 小时
            <span style={{ fontSize: 16, color: '#999', marginLeft: 8 }}>
              (约 {stats.sleepYears} 年)
            </span>
          </div>
          <div style={{ 
            height: 8, 
            background: '#eee', 
            borderRadius: 4, 
            marginTop: 16, 
            overflow: 'hidden' 
          }}>
            <div style={{ 
              width: '33.33%', 
              height: '100%', 
              background: '#2196f3' 
            }} />
          </div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 8 }}>
            约占人生的 1/3
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, unit, highlight }: { label: string, value: string | number, unit: string, highlight?: boolean }) {
  return (
    <div style={{
      padding: 24,
      borderRadius: 16,
      background: highlight ? '#fff0f0' : '#f9f9f9',
      border: highlight ? '1px solid #ffcccc' : 'none'
    }}>
      <div style={{ color: '#666', fontSize: 14, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 600, color: '#333' }}>
        {value}
        <span style={{ fontSize: 16, fontWeight: 400, marginLeft: 4, color: '#888' }}>{unit}</span>
      </div>
    </div>
  )
}
