import { supabaseAdmin } from './supabase'

const WEEKLY_LIMIT = parseInt(process.env.WEEKLY_RESUME_LIMIT ?? '3', 10)

// Get the Monday of the current week as a date string
function getWeekStart(): string {
  const now = new Date()
  const day = now.getDay() // 0=Sun, 1=Mon...
  const diff = now.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(now.setDate(diff))
  return monday.toISOString().split('T')[0]
}

export async function getUsage(userId: string): Promise<{ count: number; limit: number; remaining: number; weekStart: string }> {
  const weekStart = getWeekStart()
  const { data } = await supabaseAdmin
    .from('usage_tracking')
    .select('count')
    .eq('user_id', userId)
    .eq('week_start', weekStart)
    .single()

  const count = data?.count ?? 0
  return { count, limit: WEEKLY_LIMIT, remaining: Math.max(0, WEEKLY_LIMIT - count), weekStart }
}

export async function checkAndIncrement(userId: string): Promise<{ allowed: boolean; count: number; limit: number }> {
  const weekStart = getWeekStart()

  // Get or create usage row
  const { data: existing } = await supabaseAdmin
    .from('usage_tracking')
    .select('id, count')
    .eq('user_id', userId)
    .eq('week_start', weekStart)
    .single()

  const currentCount = existing?.count ?? 0

  if (currentCount >= WEEKLY_LIMIT) {
    return { allowed: false, count: currentCount, limit: WEEKLY_LIMIT }
  }

  if (existing) {
    await supabaseAdmin
      .from('usage_tracking')
      .update({ count: currentCount + 1 })
      .eq('id', existing.id)
  } else {
    await supabaseAdmin
      .from('usage_tracking')
      .insert({ user_id: userId, week_start: weekStart, count: 1 })
  }

  return { allowed: true, count: currentCount + 1, limit: WEEKLY_LIMIT }
}
