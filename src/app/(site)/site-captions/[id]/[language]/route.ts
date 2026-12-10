import { subtitlesFor } from '@/lib/captions'

/* One language of a spoken word video's subtitles, as WebVTT for the player's
   CC button (lib/captions.ts). /site-captions/12/ru.vtt */
export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; language: string }> },
) {
  const { id, language } = await params
  const lang = language.replace(/\.vtt$/, '')
  // a performance's video is asked for as p12, a poem's as 12
  const performance = id.startsWith('p')
  const docId = performance ? id.slice(1) : id
  if (!/^\d+$/.test(docId) || !/^[a-zA-Z-]{2,5}$/.test(lang)) return new Response('Not found', { status: 404 })
  try {
    const vtt = await subtitlesFor(docId, lang, performance ? 'performances' : 'spoken-word')
    if (vtt === null) return new Response('Not found', { status: 404 })
    return new Response(vtt, {
      headers: {
        'Content-Type': 'text/vtt; charset=utf-8',
        // short: subtitles can still be on their way, or corrected in the dashboard
        'Cache-Control': 'public, max-age=60',
      },
    })
  } catch (error) {
    console.error('[site-captions]', error)
    return new Response('WEBVTT\n', { headers: { 'Content-Type': 'text/vtt; charset=utf-8' } })
  }
}
