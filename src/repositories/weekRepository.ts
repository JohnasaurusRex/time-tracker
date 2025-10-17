import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const getWeeks = async () => {
  const weeks = await prisma.week.findMany({
    include: { dailyLogs: true },
    orderBy: { startDate: 'desc' }
  })
  return JSON.parse(JSON.stringify(weeks))
}

export const getWeekById = async (id: string) => {
  const week = await prisma.week.findUnique({
    where: { id },
    include: { dailyLogs: true }
  })
  return week ? JSON.parse(JSON.stringify(week)) : null
}

export const createWeek = async (data: { startDate: Date, endDate: Date }) => {
  const week = await prisma.week.create({ data })
  return JSON.parse(JSON.stringify(week))
}

export const updateWeek = async (id: string, data: Partial<{ startDate: Date, endDate: Date, totalHours: number, aiSummary: string }>) => {
  const week = await prisma.week.update({
    where: { id },
    data
  })
  return JSON.parse(JSON.stringify(week))
}

export const deleteWeek = async (id: string) => {
  const week = await prisma.week.delete({ where: { id } })
  return JSON.parse(JSON.stringify(week))
}