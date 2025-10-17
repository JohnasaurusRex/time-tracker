import { NextResponse } from 'next/server'
import { getWeek } from '@/services/weekService'
import { generateWeeklySummary } from '@/services/aiService'
import { modifyWeek } from '@/services/weekService'

export async function POST(req: Request) {
  try {
    const { weekId } = await req.json()
    const week = await getWeek(weekId)
    if (!week) return NextResponse.json({ error: 'Week not found' }, { status: 404 })
    const summary = await generateWeeklySummary(week, week.dailyLogs)
    await modifyWeek(weekId, { aiSummary: summary })
    return NextResponse.json({ summary })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}