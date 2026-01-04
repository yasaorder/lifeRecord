export function StatsPanel({ livedWeeks, totalWeeks, currentHour }: {
  livedWeeks: number
  totalWeeks: number
  currentHour: number
}) {
  return (
    <div style={{ display: 'flex', gap: 16 }}>
      <div>已走过 {livedWeeks} 周</div>
      <div>人生时钟 {currentHour}:00</div>
      <div>睡眠估算 8h/天</div>
    </div>
  )
}
