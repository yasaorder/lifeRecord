import type { Emotion } from '../types'
import { emotionColor } from '../domain/emotion'

export function WeekCell({
  reached,
  emotion,
  onClick,
  highlight
}: {
  reached: boolean
  emotion?: Emotion
  onClick: () => void
  highlight?: boolean
}) {
  return (
    <div
      onClick={onClick}
      style={{
        width: 12,
        height: 12,
        background: emotion ? emotionColor[emotion] : reached ? '#ccc' : '#eee',
        opacity: reached ? 1 : 0.3,
        border: highlight ? '1px solid #000' : 'none',
        boxSizing: 'border-box'
      }}
    />
  )
}
