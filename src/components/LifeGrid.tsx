import type { Emotion } from '../types'
import { emotionColor } from '../domain/emotion'

export type Cell = {
  index: number
  reached: boolean
  hasRecord: boolean
  emotions: Emotion[] // 一周内的所有心情
}

export function LifeGrid({
  data,
  lifespan,
  onClick
}: {
  data: Cell[]
  lifespan: number
  onClick: (index: number) => void
}) {
  const style: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(52, 12px)',
    gridTemplateRows: `repeat(${lifespan}, 12px)`,
    gap: '1px'
  }
  return (
    <div style={style}>
      {data.map(c => {
        let background = '#c8e6c9' // 默认浅绿色（未来）
        
        if (c.reached) {
          background = '#4caf50' // 已渡过（绿色）
        }

        if (c.emotions.length > 0) {
          if (c.emotions.length === 1) {
            background = emotionColor[c.emotions[0]]
          } else {
            // 计算每种情绪的比例
            const counts = c.emotions.reduce((acc, e) => {
              acc[e] = (acc[e] || 0) + 1
              return acc
            }, {} as Record<Emotion, number>)
            
            // 构建 linear-gradient
            // 只有有心情填写的天数参与计算（用户需求：若只有一个心情填写，则为该颜色；若有两个...按比例）
            // 注意：这里我们只取了有记录的天数。如果一周7天只有2天有记录，那么就这两天平分格子颜色？
            // 需求描述：按照各心情所占天数的比例...若有两个及以上心情填写，则按比例分配
            // 假设：一周内有记录的天数总和为 N。各情绪占比为 count/N。
            const total = c.emotions.length
            let currentPercent = 0
            const stops: string[] = []
            
            Object.entries(counts).forEach(([emotion, count]) => {
              const color = emotionColor[emotion as Emotion]
              const percent = (count / total) * 100
              stops.push(`${color} ${currentPercent}% ${currentPercent + percent}%`)
              currentPercent += percent
            })
            
            background = `linear-gradient(to right, ${stops.join(', ')})`
          }
        }

        return (
          <div
            key={c.index}
            onClick={() => onClick(c.index)}
            style={{
              width: 12,
              height: 12,
              background,
              boxSizing: 'border-box',
              cursor: 'pointer'
            }}
            title={`第 ${c.index} 周`}
          />
        )
      })}
    </div>
  )
}
