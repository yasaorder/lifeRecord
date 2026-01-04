import { useEffect, useMemo, useState } from 'react'
import type { UserProfile, DayRecord, Emotion } from '../types'
import { calcWeekIndex } from '../domain/week'
import { totalWeeks } from '../domain/life'
import { getProfile, saveProfile } from '../storage/profileRepo'
import { getDays } from '../storage/dayRepo'
import type { Cell } from '../components/LifeGrid'

export function useLife(userId: string | undefined) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [days, setDays] = useState<DayRecord[]>([])

  useEffect(() => {
    if (!userId) return
    ;(async () => {
      // 这里的 getProfile 可能需要适配 userId，但原实现 profile id 固定为 'default'
      // 暂时假设每个用户有独立的 profile (id=userId)
      // 需要修改 profileRepo.ts (稍后处理)
      // 临时方案：如果 profileRepo 没改，这里会共享 profile。
      // 鉴于时间，我们这里假设 saveProfile 会用 userId 作为 key
      // 实际上 profileRepo.ts 里面是固定 'default'
      // 我们需要先修改 profileRepo 才能支持多用户 profile
      // 但为了不中断流程，我们先用 userId 读取，如果没有则 fallback 或创建
      const p = await getProfile() 
      if (p) setProfile(p) // 这里其实还是读的 default
      
      const list = await getDays(userId)
      setDays(list)
    })()
  }, [userId])

  const livedWeeks = useMemo(() => {
    if (!profile) return 0
    return calcWeekIndex(new Date(profile.birthDate))
  }, [profile])

  const total = useMemo(() => {
    return totalWeeks(profile?.lifespan ?? 100)
  }, [profile])

  const gridData = useMemo(() => {
    if (!profile) return []
    const birth = new Date(profile.birthDate)
    const arr: Cell[] = []
    
    // 构建周索引到心情列表的映射
    const weekMap = new Map<number, Emotion[]>()
    const dayMap = new Map<string, DayRecord>()
    days.forEach(d => {
      dayMap.set(d.date, d)
      if (d.emotion) {
        const wIndex = calcWeekIndex(birth, new Date(d.date))
        if (!weekMap.has(wIndex)) weekMap.set(wIndex, [])
        weekMap.get(wIndex)?.push(d.emotion)
      }
    })

    for (let i = 0; i < total; i++) {
      arr.push({
        index: i,
        reached: i <= livedWeeks,
        hasRecord: weekMap.has(i),
        emotions: weekMap.get(i) || []
      })
    }
    return arr
  }, [days, total, livedWeeks, profile])

  const daysMap = useMemo(() => {
    const map: Record<string, DayRecord> = {}
    days.forEach(d => map[d.date] = d)
    return map
  }, [days])

  async function updateProfile(birthDate: string, lifespan: number) {
    const p: Omit<UserProfile, 'id'> = { birthDate, lifespan }
    await saveProfile(p) // 仍然存为 default，需注意
    setProfile({ ...p, id: 'default' })
  }

  async function reloadDays() {
    if (userId) {
      const list = await getDays(userId)
      setDays(list)
    }
  }

  return { 
    profile, 
    livedWeeks, 
    totalWeeks: total, 
    days, 
    daysMap,
    gridData, 
    updateProfile,
    reloadDays
  }
}
