import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { auth } from '@/lib/auth'
import { checkAndIncrement } from '@/lib/usage'
import { supabaseAdmin } from '@/lib/supabase'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

function buildSystemPrompt(settings: Record<string, string>): string {
  const { tone, industry, focus, pageLength, dateFormat, numberFormat, sections, sectionOrder, formatPreset } = settings

  const sectionList = sections ? JSON.parse(sections).filter((s: {include: boolean}) => s.include).map((s: {name: string}) => s.name).join(', ') : 'all sections'
  const orderList = sectionOrder ? JSON.parse(sectionOrder).join(', ') : 'original order'

  return `You are an expert resume writer and career coach. Transform the provided resume into a polished, professional document.

FORMAT PRESET: ${formatPreset || 'modern'}
${formatPreset === 'traditional' ? '- Use traditional formatting: full dates, spelled-out numbers, formal language' : ''}
${formatPreset === 'modern' ? '- Use modern formatting: clean bullets, action verbs, quantified achievements' : ''}
${formatPreset === 'minimal' ? '- Use minimal formatting: concise bullets, no filler, every word earns its place' : ''}
${formatPreset === 'executive' ? '- Use executive formatting: strategic framing, board-level language, P&L focus' : ''}

TONE: ${tone || 'mid-level'} — ${tone === 'executive' ? 'authoritative, strategic, C-suite ready' : tone === 'early-career' ? 'energetic, growth-oriented, achievement-focused' : 'accomplished, results-driven, collaborative'}
INDUSTRY: ${industry || 'general'}
FOCUS: ${focus === 'ats-keywords' ? 'ATS keyword optimization only' : focus === 'star-bullets' ? 'STAR format rewriting only' : 'Both ATS keywords and STAR format bullets'}

DATE FORMAT: ${dateFormat === 'full' ? 'January 2021 – March 2024' : dateFormat === 'short' ? 'Jan 2021 – Mar 2024' : 'Q1 2021 – Q1 2024'}
NUMBER FORMAT: ${numberFormat === 'abbreviated' ? 'Use abbreviations: 2.4M, 34%, $30K' : 'Spell out: 2.4 million, 34 percent, $30,000'}

SECTIONS TO INCLUDE: ${sectionList}
SECTION ORDER: ${orderList}

PAGE LENGTH: ${pageLength === '1' ? 'Target 1 page — be ruthlessly concise, cut anything not essential' : pageLength === '2' ? 'Target 2 pages — comprehensive but no fluff' : 'Any length — prioritize completeness'}

RULES:
1. Rewrite bullets in STAR format — Situation, Task, Action, Result — lead with strong action verbs
2. Quantify every achievement where possible — add realistic estimates if missing, mark with [~]
3. Remove passive voice, filler words, and vague claims
4. Never invent companies, roles, or dates
5. If job description provided, naturally weave in its keywords
6. Only include sections specified above, in the order specified
7. After the resume output, add exactly: ---\nATS_SCORE: X\n(X = 0-100, keyword match vs JD, or 75 if no JD)

OUTPUT: Complete optimized resume as plain text.`
}

function buildUserPrompt(resumeText: string, extraPoints: string, jobDescription: string | null, settings: Record<string, string>): string {
  return `${jobDescription ? `JOB DESCRIPTION TO TARGET:\n${jobDescription}\n\n` : ''}${extraPoints ? `EXTRA POINTS TO INCORPORATE (not in original resume):\n${extraPoints}\n\n` : ''}RAW RESUME:\n${resumeText}\n\nOptimize this resume now following all instructions.`
}

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })

    const usage = await checkAndIncrement(session.user.id)
    if (!usage.allowed) {
      return NextResponse.json({ error: `Weekly limit reached. ${usage.limit} resumes/week. Resets Monday.`, limitReached: true }, { status: 429 })
    }

    const body = await req.json()
    const { resumeText, extraPoints = '', jobDescription, settings = {}, title = 'Untitled Resume' } = body

    if (!resumeText?.trim()) return NextResponse.json({ error: 'Resume text is required.' }, { status: 400 })

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 4096,
      system: buildSystemPrompt(settings),
      messages: [{ role: 'user', content: buildUserPrompt(resumeText, extraPoints, jobDescription || null, settings) }],
    })

    const fullOutput = message.content[0].type === 'text' ? message.content[0].text : ''
    const atsMatch = fullOutput.match(/ATS_SCORE:\s*(\d+)/)
    const atsScore = atsMatch ? parseInt(atsMatch[1], 10) : null
    const optimizedText = fullOutput.replace(/---\nATS_SCORE:\s*\d+/, '').trim()

    const { data: saved } = await supabaseAdmin
      .from('resumes')
      .insert({
        user_id: session.user.id,
        title,
        original_text: resumeText,
        optimized_text: optimizedText,
        job_description: jobDescription || null,
        settings: { ...settings, extraPoints: extraPoints ? 'yes' : 'no' },
        ats_score: atsScore,
        status: 'complete',
      })
      .select('id')
      .single()

    return NextResponse.json({
      optimizedText,
      atsScore,
      resumeId: saved?.id,
      usage: { count: usage.count, limit: usage.limit, remaining: usage.limit - usage.count },
    })
  } catch (err) {
    console.error('Optimize error:', err)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
