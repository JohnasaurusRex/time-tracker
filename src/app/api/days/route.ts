import { NextResponse } from 'next/server'
import { getDailyLogsByWeekId, createDailyLog, updateDailyLog, deleteDailyLog } from '@/repositories/dailyLogRepository'
import { modifyWeek } from '@/services/weekService'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const weekId = searchParams.get('weekId')
    if (!weekId) return NextResponse.json({ error: 'weekId required' }, { status: 400 })
    const logs = await getDailyLogsByWeekId(weekId)
    return NextResponse.json(logs)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { weekId, date, commitMessage, notes, renderedHours } = await req.json()
    const log = await createDailyLog({ weekId, date: new Date(date), commitMessage, notes, renderedHours })
    // Update week's totalHours
    await modifyWeek(weekId, {})
    return NextResponse.json(log)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const { id, date, commitMessage, notes, renderedHours } = await req.json()
    const log = await updateDailyLog(id, { date: date ? new Date(date) : undefined, commitMessage, notes, renderedHours })
    // Update week's totalHours
    const weekId = log.weekId
    await modifyWeek(weekId, {})
    return NextResponse.json(log)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
    const log = await deleteDailyLog(id)
    // Update week's totalHours
    const weekId = log.weekId
    await modifyWeek(weekId, {})
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}