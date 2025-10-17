import { getWeeks, getWeekById, createWeek, updateWeek, deleteWeek } from '../repositories/weekRepository'
import { calculateTotalHours } from '../lib/utils'
import { Week, DailyLog } from '@prisma/client'

type WeekWithLogs = Week & { dailyLogs: DailyLog[] }

export const getAllWeeks = async () => {
  const weeks = await getWeeks() as WeekWithLogs[]
  return weeks.map((week: WeekWithLogs) => ({
    ...week,
    totalHours: calculateTotalHours(week.dailyLogs)
  }))
}

export const getWeek = async (id: string) => {
  const week = await getWeekById(id) as WeekWithLogs | null
  if (!week) return null
  return {
    ...week,
    totalHours: calculateTotalHours(week.dailyLogs)
  }
}

export const addWeek = async (data: { startDate: Date, endDate: Date }) => {
  return await createWeek(data)
}

export const modifyWeek = async (id: string, data: Partial<{ startDate: Date, endDate: Date, aiSummary: string }>) => {
  const week = await getWeek(id)
  if (!week) throw new Error('Week not found')
  const totalHours = calculateTotalHours(week.dailyLogs)
  return await updateWeek(id, { ...data, totalHours })
}

export const removeWeek = async (id: string) => {
  return await deleteWeek(id)
}