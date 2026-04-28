import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

    const ext = file.name.split('.').pop()?.toLowerCase()
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    let text = ''

    if (ext === 'txt' || ext === 'md') {
      text = buffer.toString('utf-8')

    } else if (ext === 'pdf') {
      const pdfParse = (await import('pdf-parse')).default
      const data = await pdfParse(buffer)
      text = data.text

    } else if (ext === 'docx') {
      const JSZip = (await import('jszip')).default
      const zip = await JSZip.loadAsync(buffer)
      const docXml = await zip.file('word/document.xml')?.async('text') ?? ''
      // Strip XML tags cleanly
      text = docXml
        .replace(/\r\n|\r/g, '\n')
        .replace(/<w:p[ >][^>]*>/gi, '\n')
        .replace(/<w:br[^>]*>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/\n{3,}/g, '\n\n')
        .trim()

    } else {
      return NextResponse.json({ error: 'Unsupported type. Upload PDF, DOCX, or TXT.' }, { status: 400 })
    }

    if (!text.trim()) return NextResponse.json({ error: 'Could not extract text. Try pasting manually.' }, { status: 400 })
    return NextResponse.json({ text: text.trim() })

  } catch (err) {
    console.error('File parse error:', err)
    return NextResponse.json({ error: 'Failed to parse file. Try pasting manually.' }, { status: 500 })
  }
}
