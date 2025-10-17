import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const getDailyLogsByWeekId = async (weekId: string) => {
  const logs = await prisma.dailyLog.findMany({
    where: { weekId },
    orderBy: { date: 'asc' }
  })
  return JSON.parse(JSON.stringify(logs))
}

export const createDailyLog = async (data: { weekId: string, date: Date, commitMessage: string, notes?: string, renderedHours: number }) => {
  const log = await prisma.dailyLog.create({ data })
  return JSON.parse(JSON.stringify(log))
}

export const updateDailyLog = async (id: string, data: Partial<{ date: Date, commitMessage: string, notes?: string, renderedHours: number }>) => {
  const log = await prisma.dailyLog.update({
    where: { id },
    data
  })
  return JSON.parse(JSON.stringify(log))
}

export const deleteDailyLog = async (id: string) => {
  const log = await prisma.dailyLog.delete({ where: { id } })
  return JSON.parse(JSON.stringify(log))
}