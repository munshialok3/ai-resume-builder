export interface Resume {
  id: string
  title: string
  original_text: string
  optimized_text: string
  job_description?: string
  settings: {
    tone: string
    industry: string
    focus: string
  }
  ats_score?: number
  status: string
  created_at: string
}

export interface UsageData {
  count: number
  limit: number
  remaining: number
  weekStart: string
}

export type Tone = 'executive' | 'mid-level' | 'early-career'
export type Industry = 'tech' | 'finance' | 'consulting' | 'marketing' | 'general'
export type Focus = 'ats-keywords' | 'star-bullets' | 'both'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      googleId: string
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}
