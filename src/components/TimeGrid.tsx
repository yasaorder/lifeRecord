import { emotionColor } from '../domain/emotion'
import type { DayRecord } from '../types'

export function TimeGrid({
  records,
  totalDays,
  onClick
}: {
  records: Record<string, DayRecord> // YYYY-MM-DD -> record
  totalDays: number
  onClick: (date: string) => void
}) {
  const today = new Date()
  const cells = []
  
  // 简单起见，这里假设 totalDays 对应当前年或月的天数
  // 实际需要根据上下文生成日期列表
  // 这里的实现需要依赖传入的 startDate
  
  return null // 占位，实际逻辑在下面 YearGrid 和 MonthGrid 实现
}

export function YearGrid({
  year,
  records,
  onClick
}: {
  year: number
  records: Record<string, DayRecord>
  onClick: (date: string) => void
}) {
  const daysInYear = ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) ? 366 : 365
  const startDate = new Date(year, 0, 1)
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]

  const cells = []
  for (let i = 0; i < daysInYear; i++) {
    const d = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000)
    const dateStr = d.toISOString().split('T')[0]
    const rec = records[dateStr]
    const isFuture = d > today
    
    let background = '#c8e6c9' // 默认未来浅绿
    if (!isFuture) background = '#4caf50' // 过去绿色
    if (rec?.emotion) background = emotionColor[rec.emotion]

    cells.push(
      <div
        key={dateStr}
        onClick={() => onClick(dateStr)}
        style={{
          width: 12,
          height: 12,
          background,
          cursor: 'pointer',
          border: dateStr === todayStr ? '1px solid #000' : 'none',
          boxSizing: 'border-box'
        }}
        title={`${dateStr} ${rec?.title || ''}`}
      />
    )
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(20, 12px)', // 一行20天？或者按月分块？
      // 为了美观，通常年视图按月分块，或者直接平铺
      // 365格平铺：可以一行28个
      gap: 2,
      maxWidth: '100%',
      justifyContent: 'center'
    }}>
      {cells}
    </div>
  )
}

export function MonthGrid({
  year,
  month, // 0-11
  records,
  onClick
}: {
  year: number
  month: number
  records: Record<string, DayRecord>
  onClick: (date: string) => void
}) {
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const startDate = new Date(year, month, 1)
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]

  const cells = []
  for (let i = 0; i < daysInMonth; i++) {
    const d = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000)
    const dateStr = d.toISOString().split('T')[0]
    const rec = records[dateStr]
    const isFuture = d > today

    let background = '#c8e6c9'
    if (!isFuture) background = '#4caf50'
    if (rec?.emotion) background = emotionColor[rec.emotion]

    cells.push(
      <div
        key={dateStr}
        onClick={() => onClick(dateStr)}
        style={{
          aspectRatio: '1',
          background,
          cursor: 'pointer',
          border: dateStr === todayStr ? '2px solid #000' : 'none',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 12,
          color: rec?.emotion === 'hard' ? '#fff' : '#000'
        }}
      >
        {i + 1}
      </div>
    )
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap: 8,
      padding: 16
    }}>
      {cells}
    </div>
  )
}
