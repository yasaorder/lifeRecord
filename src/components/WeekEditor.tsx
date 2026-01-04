import { useEffect, useState } from 'react'
import type { Emotion, WeekRecord } from '../types'
import { saveWeek, getWeek } from '../storage/weekRepo'
import { getWeekDateRange } from '../domain/week'
import { emotionColor } from '../domain/emotion'

export function WeekEditor({
  open,
  weekIndex,
  birthDate,
  onClose,
  onSaved
}: {
  open: boolean
  weekIndex: number | null
  birthDate: string
  onClose: () => void
  onSaved: () => void
}) {
  const [emotion, setEmotion] = useState<Emotion | undefined>(undefined)
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [image, setImage] = useState<Blob | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      if (open && weekIndex !== null) {
        const rec = await getWeek(weekIndex)
        setEmotion(rec?.emotion)
        setTitle(rec?.title ?? '')
        setNote(rec?.note ?? '')
        if (rec?.image) {
          setImage(rec.image)
          setPreviewUrl(URL.createObjectURL(rec.image))
        } else {
          setImage(null)
          setPreviewUrl(null)
        }
      }
    })()
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [open, weekIndex])

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImage(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  function clearImage() {
    setImage(null)
    setPreviewUrl(null)
  }

  async function save() {
    if (weekIndex === null) return
    const record: WeekRecord = {
      weekIndex,
      emotion,
      title,
      note,
      image: image ?? undefined,
      updatedAt: Date.now()
    }
    await saveWeek(record)
    onSaved()
    onClose()
  }

  if (!open || weekIndex === null) return null

  const { start, end } = getWeekDateRange(new Date(birthDate), weekIndex)
  const dateStr = `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`

  return (
    <div style={{
      position: 'fixed',
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(2px)'
    }}>
      <div style={{
        background: '#fff',
        padding: 24,
        width: 400,
        maxHeight: '90vh',
        overflowY: 'auto',
        borderRadius: 12,
        boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }}>
        {/* Header */}
        <div style={{ borderBottom: '1px solid #eee', paddingBottom: 12 }}>
          <h2 style={{ margin: '0 0 4px 0', fontSize: 18 }}>第 {weekIndex} 周</h2>
          <div style={{ color: '#666', fontSize: 14 }}>{dateStr}</div>
        </div>

        {/* Emotion Selector */}
        <div>
          <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>情绪（可选）</label>
          <div style={{ display: 'flex', gap: 12 }}>
            <EmotionBtn 
              active={emotion === 'happy'} 
              color={emotionColor.happy} 
              onClick={() => setEmotion(emotion === 'happy' ? undefined : 'happy')} 
              label="喜悦 😊"
            />
            <EmotionBtn 
              active={emotion === 'neutral'} 
              color={emotionColor.neutral} 
              onClick={() => setEmotion(emotion === 'neutral' ? undefined : 'neutral')} 
              label="平静 😐"
            />
            <EmotionBtn 
              active={emotion === 'hard'} 
              color={emotionColor.hard} 
              onClick={() => setEmotion(emotion === 'hard' ? undefined : 'hard')} 
              label="难过 😔"
            />
          </div>
        </div>

        {/* Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500 }}>标题</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="本周发生了什么？"
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 6,
                border: '1px solid #ddd',
                boxSizing: 'border-box',
                fontSize: 14
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500 }}>详情</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="详细记录..."
              style={{
                width: '100%',
                height: 100,
                padding: '8px 12px',
                borderRadius: 6,
                border: '1px solid #ddd',
                boxSizing: 'border-box',
                fontSize: 14,
                resize: 'none'
              }}
            />
          </div>
          
          {/* Image Upload */}
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500 }}>图片</label>
            {!previewUrl ? (
              <label style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: 100,
                border: '1px dashed #ccc',
                borderRadius: 6,
                cursor: 'pointer',
                color: '#666',
                fontSize: 14,
                background: '#f9f9f9'
              }}>
                <span>点击上传图片</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  style={{ display: 'none' }} 
                />
              </label>
            ) : (
              <div style={{ position: 'relative' }}>
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  style={{ 
                    width: '100%', 
                    maxHeight: 200, 
                    objectFit: 'cover', 
                    borderRadius: 6 
                  }} 
                />
                <button 
                  onClick={clearImage}
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    background: 'rgba(0,0,0,0.6)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '50%',
                    width: 24,
                    height: 24,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8 }}>
          <button 
            onClick={onClose}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: '1px solid #ddd',
              background: '#fff',
              cursor: 'pointer'
            }}
          >
            取消
          </button>
          <button 
            onClick={save}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: 'none',
              background: '#333',
              color: '#fff',
              cursor: 'pointer'
            }}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

function EmotionBtn({ active, color, onClick, label }: { active: boolean, color: string, onClick: () => void, label: string }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '8px 4px',
        borderRadius: 6,
        border: active ? `2px solid ${color}` : '1px solid #eee',
        background: active ? `${color}22` : '#fff',
        cursor: 'pointer',
        fontSize: 12,
        color: active ? color : '#333',
        fontWeight: active ? 'bold' : 'normal',
        transition: 'all 0.2s'
      }}
    >
      {label}
    </button>
  )
}
