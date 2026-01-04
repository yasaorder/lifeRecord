import { useState, useMemo } from 'react'
import { generateYearVideo } from '../utils/videoGenerator'
import type { DayRecord } from '../types'

export function VideoGenerator({
  records,
  onClose,
  title
}: {
  records: DayRecord[]
  onClose: () => void
  title: string
}) {
  const [generating, setGenerating] = useState(false)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)

  const images = useMemo(() => {
    return records
      .filter(r => r.image)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(r => r.image!)
  }, [records])

  async function generate() {
    if (generating) return
    setGenerating(true)
    try {
      const url = await generateYearVideo(images)
      setVideoUrl(url)
    } catch (e) {
      console.error(e)
      alert('生成失败: ' + (e as Error).message)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.8)',
      zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        background: '#fff',
        padding: 32,
        borderRadius: 16,
        width: 500,
        maxWidth: '90%',
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ margin: 0 }}>{title} 视频回顾</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: 20, cursor: 'pointer' }}>×</button>
        </div>

        {videoUrl ? (
          <div>
             <video src={videoUrl} controls autoPlay style={{ width: '100%', borderRadius: 8, marginBottom: 16 }} />
             <button 
               onClick={() => setVideoUrl(null)}
               style={{
                 padding: '8px 16px',
                 background: '#f5f5f5',
                 border: 'none',
                 borderRadius: 4,
                 cursor: 'pointer'
               }}
             >
               返回
             </button>
             <a 
               href={videoUrl} 
               download={`life-record-${title}.webm`}
               style={{
                 display: 'inline-block',
                 marginLeft: 12,
                 padding: '8px 16px',
                 background: '#2196f3',
                 color: '#fff',
                 borderRadius: 4,
                 textDecoration: 'none'
               }}
             >
               下载视频
             </a>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 20 }}>
            <div style={{ marginBottom: 20, color: '#666' }}>
              共找到 {images.length} 张照片
            </div>
            {images.length > 0 ? (
              <button
                onClick={generate}
                disabled={generating}
                style={{
                  padding: '12px 24px',
                  background: '#333',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 16,
                  cursor: generating ? 'wait' : 'pointer',
                  opacity: generating ? 0.7 : 1
                }}
              >
                {generating ? '生成中...' : '开始生成'}
              </button>
            ) : (
              <div style={{ color: '#999' }}>本时间段内没有上传图片</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
