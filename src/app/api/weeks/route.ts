import { NextResponse } from 'next/server'
import { getAllWeeks, addWeek } from '@/services/weekService'

export async function GET() {
  try {
    const weeks = await getAllWeeks()
    return NextResponse.json(weeks)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { startDate, endDate } = await req.json()
    const week = await addWeek({ startDate: new Date(startDate), endDate: new Date(endDate) })
    return NextResponse.json(week)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}