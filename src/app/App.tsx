import { useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useLife } from '../hooks/useLife'
import { LifeGrid } from '../components/LifeGrid'
import { YearGrid, MonthGrid } from '../components/TimeGrid'
import { DayEditor } from '../components/DayEditor'
import { StatsPanel } from '../components/StatsPanel'
import { StatsView } from '../components/StatsView'
import { SetupView } from '../components/SetupView'
import { VideoGenerator } from '../components/YearVideoGenerator'
import { AuthView } from '../components/AuthView'
import { calcLifeProgress } from '../domain/life'
import { getWeekDateRange } from '../domain/week'

type ViewMode = 'life' | 'year' | 'month'

export default function App() {
  const { user, loading, login, register, logout } = useAuth()
  const { profile, gridData, updateProfile, totalWeeks, livedWeeks, days, daysMap, reloadDays } = useLife(user?.id)
  
  const [viewMode, setViewMode] = useState<ViewMode>('life')
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth())
  
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingDate, setEditingDate] = useState<string>('')
  
  const [statsOpen, setStatsOpen] = useState(false)
  const [videoOpen, setVideoOpen] = useState(false)

  const progress = useMemo(() => {
    if (!profile) return { livedWeeks: 0, currentHour: 0 }
    return calcLifeProgress(new Date(profile.birthDate), profile.lifespan)
  }, [profile])

  // 计算当前视图下的记录集，用于视频生成
  const currentViewRecords = useMemo(() => {
    if (viewMode === 'year') {
      return days.filter(d => d.date.startsWith(`${currentYear}-`))
    }
    if (viewMode === 'month') {
      const m = String(currentMonth + 1).padStart(2, '0')
      return days.filter(d => d.date.startsWith(`${currentYear}-${m}-`))
    }
    // life view use all (or maybe filter by year? logic TBD)
    // for video gen in life view, we might want to show all or select year
    return days 
  }, [days, viewMode, currentYear, currentMonth])

  if (loading) return <div>Loading...</div>

  if (!user) {
    return <AuthView onLogin={login} onRegister={register} />
  }

  if (!profile) {
    return (
      <SetupView onSave={(birthDate, lifespan) => updateProfile(birthDate, lifespan)} />
    )
  }

  function handleCellClick(indexOrDate: number | string) {
    if (typeof indexOrDate === 'number') {
      // Week click (Life View) -> Open first day of that week? 
      // 或者我们可以弹出一个周摘要，但现在编辑器是 DayEditor
      // 策略：点击周格子 -> 打开该周周一的编辑器
      // 或者：LifeView 应该切换到该周的 WeekView (暂无)，或者跳转到该周所在的 MonthView?
      // 简单起见：打开该周周一
      const { start } = getWeekDateRange(new Date(profile!.birthDate), indexOrDate)
      const dateStr = start.toISOString().split('T')[0]
      setEditingDate(dateStr)
      setEditorOpen(true)
    } else {
      // Date click
      setEditingDate(indexOrDate)
      setEditorOpen(true)
    }
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>{user.username} 的人生记录</h2>
          <button onClick={logout} style={{ fontSize: 12, border: 'none', background: 'none', color: '#666', cursor: 'pointer', textDecoration: 'underline' }}>退出</button>
        </div>
        
        <div style={{ display: 'flex', gap: 4, background: '#f5f5f5', padding: 4, borderRadius: 8 }}>
          {(['life', 'year', 'month'] as const).map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{
                border: 'none',
                background: viewMode === mode ? '#fff' : 'transparent',
                padding: '6px 12px',
                borderRadius: 6,
                cursor: 'pointer',
                fontWeight: viewMode === mode ? 600 : 400,
                boxShadow: viewMode === mode ? '0 2px 4px rgba(0,0,0,0.05)' : 'none'
              }}
            >
              {{ life: '人生', year: '年度', month: '月度' }[mode]}
            </button>
          ))}
        </div>
      </div>

      {/* Stats & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: 12, borderRadius: 12, border: '1px solid #eee' }}>
        <StatsPanel livedWeeks={livedWeeks} totalWeeks={totalWeeks} currentHour={progress.currentHour} />
        <div style={{ display: 'flex', gap: 8 }}>
          {(viewMode === 'year' || viewMode === 'month') && (
            <button 
              onClick={() => setVideoOpen(true)}
              style={{
                padding: '6px 12px',
                fontSize: 12,
                background: '#fff3e0',
                border: '1px solid #ffe0b2',
                color: '#e65100',
                borderRadius: 6,
                cursor: 'pointer'
              }}
            >
              生成{viewMode === 'year' ? '年度' : '月度'}视频
            </button>
          )}
          <button 
            onClick={() => setStatsOpen(true)}
            style={{
              padding: '6px 12px',
              fontSize: 12,
              background: '#e3f2fd',
              border: '1px solid #bbdefb',
              color: '#1565c0',
              borderRadius: 6,
              cursor: 'pointer'
            }}
          >
            详细统计
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ background: '#fff', padding: 16, borderRadius: 12, minHeight: 400 }}>
        {viewMode === 'life' && (
          <LifeGrid data={gridData} lifespan={profile.lifespan} onClick={handleCellClick} />
        )}

        {viewMode === 'year' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
              <button onClick={() => setCurrentYear(y => y - 1)}>&lt;</button>
              <span style={{ fontSize: 18, fontWeight: 600 }}>{currentYear} 年</span>
              <button onClick={() => setCurrentYear(y => y + 1)}>&gt;</button>
            </div>
            <YearGrid year={currentYear} records={daysMap} onClick={handleCellClick} />
          </div>
        )}

        {viewMode === 'month' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
              <button onClick={() => {
                if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1) }
                else setCurrentMonth(m => m - 1)
              }}>&lt;</button>
              <span style={{ fontSize: 18, fontWeight: 600 }}>{currentYear} 年 {currentMonth + 1} 月</span>
              <button onClick={() => {
                if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1) }
                else setCurrentMonth(m => m + 1)
              }}>&gt;</button>
            </div>
            <MonthGrid year={currentYear} month={currentMonth} records={daysMap} onClick={handleCellClick} />
          </div>
        )}
      </div>
      
      <DayEditor
        open={editorOpen}
        userId={user.id}
        date={editingDate}
        onClose={() => setEditorOpen(false)}
        onSaved={reloadDays}
      />

      {statsOpen && (
        <StatsView 
          livedWeeks={livedWeeks} 
          totalWeeks={totalWeeks} 
          onClose={() => setStatsOpen(false)} 
        />
      )}

      {videoOpen && (
        <VideoGenerator
          records={currentViewRecords}
          title={viewMode === 'year' ? `${currentYear}年` : `${currentYear}年${currentMonth+1}月`}
          onClose={() => setVideoOpen(false)}
        />
      )}
    </div>
  )
}
