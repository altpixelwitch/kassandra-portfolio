import { spawn } from 'node:child_process'
import path from 'node:path'
import { getPayloadClient } from './payload'
import { AUTO_LANGUAGES, type AutoLanguage, remembered, translateNew } from './autoTranslate'

/* Subtitles for Kass's spoken word videos, made automatically (Emma, 9 Dec).

   After a video is saved in the dashboard, scripts/transcribe.mjs listens to
   it in a separate process and writes down what she says, with timings. The
   English is saved on the poem as "Subtitles" (Poetry › the poem), where Kass
   can correct any word. Each language is translated from that English the
   first time someone asks for it (lib/autoTranslate.ts) and remembered.
   The Poetry page's player offers them under its CC button. */

export type Cue = { start: number; end: number; text: string }

type Poem = {
  id: number | string
  video?: number | { id: number; filename?: string | null } | null
  subtitles?: string | null
  subtitlesStatus?: string | null
}

/* the collections whose videos get subtitles; a performance's id is sent as p12 */
export type CaptionCollection = 'spoken-word' | 'performances'
const running = new Set<string>()
let queue: Promise<void> = Promise.resolve()

/* ---------- WebVTT ---------- */

const stamp = (seconds: number) => {
  const total = Math.max(0, seconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = (total % 60).toFixed(3).padStart(6, '0')
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${s}`
}

const seconds = (value: string) => {
  const parts = value.trim().replace(',', '.').split(':').map(Number)
  return parts.reduce((sum, part) => sum * 60 + part, 0)
}

/* narrower subtitles (Emma, 9 Dec: "it's too wide"): a longer line is broken
   into two balanced lines, and the cue box takes the middle 70% of the video */
function twoLines(text: string) {
  if (text.length <= 34 || text.includes('\n')) return text
  const words = text.split(' ')
  let best = 0
  let bestGap = Infinity
  let left = 0
  for (let i = 0; i < words.length - 1; i++) {
    left += words[i].length + (i ? 1 : 0)
    const gap = Math.abs(text.length - left * 2)
    if (gap < bestGap) {
      bestGap = gap
      best = i
    }
  }
  return words.slice(0, best + 1).join(' ') + '\n' + words.slice(best + 1).join(' ')
}

/* for the player, a long subtitle is cut into short pieces shown one after
   another, each at most two short lines, so they never cover her face
   (Emma, 9 Dec); its time is shared out by length */
const PIECE = 64
function shortPieces(cues: Cue[]): Cue[] {
  const out: Cue[] = []
  for (const cue of cues) {
    const text = cue.text.replace(/\s+/g, ' ').trim()
    if (text.length <= PIECE) {
      out.push({ ...cue, text })
      continue
    }
    const count = Math.ceil(text.length / PIECE)
    const target = text.length / count
    const pieces: string[] = []
    let current = ''
    for (const word of text.split(' ')) {
      const next = (current + ' ' + word).trim()
      // prefer to break after punctuation once a piece is long enough
      if (current && (next.length > target * 1.15 || (current.length > target * 0.6 && /[,.;:!?…]$/.test(current))) && pieces.length < count * 2) {
        pieces.push(current)
        current = word
      } else current = next
    }
    if (current) pieces.push(current)
    const total = pieces.reduce((sum, piece) => sum + piece.length, 0)
    let at = cue.start
    for (const piece of pieces) {
      const length = ((cue.end - cue.start) * piece.length) / total
      out.push({ start: at, end: at + length, text: piece })
      at += length
    }
  }
  return out
}

export function toVtt(cues: Cue[], forPlayer = false) {
  if (forPlayer) cues = shortPieces(cues)
  const settings = forPlayer ? ' size:70% align:center' : ''
  return (
    'WEBVTT\n\n' +
    cues
      .map(
        (cue) =>
          `${stamp(cue.start)} --> ${stamp(cue.end)}${settings}\n${forPlayer ? twoLines(cue.text) : cue.text}`,
      )
      .join('\n\n') +
    '\n'
  )
}

/* reads the subtitles back, including after Kass has edited them by hand */
export function fromVtt(text: string): Cue[] {
  const cues: Cue[] = []
  for (const block of text.replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n').map((line) => line.trim()).filter(Boolean)
    const timing = lines.findIndex((line) => line.includes('-->'))
    if (timing < 0) continue
    const [from, to] = lines[timing].split('-->').map((part) => part.trim().split(' ')[0])
    const words = lines.slice(timing + 1).join(' ').trim()
    const start = seconds(from)
    const end = seconds(to)
    if (words && Number.isFinite(start) && Number.isFinite(end)) cues.push({ start, end, text: words })
  }
  return cues
}

/* ---------- listening to a video ---------- */

function transcribe(file: string): Promise<Cue[]> {
  return new Promise((resolve, reject) => {
    const script = path.join(process.cwd(), 'scripts', 'transcribe.mjs')
    const child = spawn(process.execPath, ['--max-old-space-size=2048', script, file], {
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let out = ''
    let err = ''
    child.stdout.on('data', (chunk) => (out += chunk))
    child.stderr.on('data', (chunk) => (err += chunk))
    const timer = setTimeout(() => child.kill('SIGKILL'), 30 * 60 * 1000)
    child.on('error', reject)
    child.on('close', (code) => {
      clearTimeout(timer)
      if (code !== 0) return reject(new Error(`transcribe exited ${code}: ${err.slice(-500)}`))
      try {
        const last = out.trim().split('\n').at(-1) || '{}'
        resolve((JSON.parse(last) as { cues?: Cue[] }).cues ?? [])
      } catch (error) {
        reject(error)
      }
    })
  })
}

async function videoFile(poem: Poem) {
  const payload = await getPayloadClient()
  const id = typeof poem.video === 'object' ? poem.video?.id : poem.video
  if (!id) return null
  const media = (await payload.findByID({ collection: 'media', id, depth: 0, overrideAccess: true })) as {
    filename?: string | null
  }
  if (!media?.filename) return null
  const dir = path.join(process.env.UPLOADS_DIR || path.join(process.cwd(), 'uploads'), 'media')
  return path.join(dir, media.filename)
}

async function setPoem(id: Poem['id'], data: Partial<Poem>, collection: CaptionCollection) {
  const payload = await getPayloadClient()
  await payload.update({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: collection as any,
    id,
    data: data as Record<string, unknown>,
    overrideAccess: true,
    context: { captions: true },
  })
}

async function run(id: Poem['id'], collection: CaptionCollection) {
  const key = `${collection}:${id}`
  try {
    const payload = await getPayloadClient()
    const poem = (await payload.findByID({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: collection as any,
      id,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Poem
    const file = await videoFile(poem)
    if (!file) return
    await setPoem(id, { subtitlesStatus: 'working' }, collection)
    const cues = await transcribe(file)
    await setPoem(id, { subtitles: cues.length ? toVtt(cues) : '', subtitlesStatus: 'done' }, collection)
  } catch (error) {
    console.error('[captions]', id, error)
    await setPoem(id, { subtitlesStatus: 'failed' }, collection).catch(() => undefined)
  } finally {
    running.delete(key)
  }
}

/* one video at a time, so the server is never listening to two at once */
export function makeSubtitles(id: Poem['id'], collection: CaptionCollection = 'spoken-word') {
  const key = `${collection}:${id}`
  if (running.has(key)) return
  running.add(key)
  queue = queue.then(() => run(id, collection))
}

export const isMaking = (id: Poem['id'], collection: CaptionCollection = 'spoken-word') =>
  running.has(`${collection}:${id}`)

/* ---------- one language for the player ---------- */

export async function subtitlesFor(id: string, language: string, collection: CaptionCollection = 'spoken-word') {
  const payload = await getPayloadClient()
  const poem = (await payload
    .findByID({ // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: collection as any, id, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Poem | null
  if (!poem) return null

  const english = poem.subtitles?.trim()
  if (!english) {
    // not made yet (an older video, or the server restarted mid-way): start now
    if (poem.video && poem.subtitlesStatus !== 'failed' && !isMaking(id, collection)) makeSubtitles(id, collection)
    return 'WEBVTT\n'
  }
  const cues = fromVtt(english)
  if (language === 'en' || !AUTO_LANGUAGES.includes(language as AutoLanguage)) return toVtt(cues, true)

  const lang = language as AutoLanguage
  const lines = [...new Set(cues.map((cue) => cue.text))]
  // a hand translation in i18n/translations.ts wins over the machine one
  const { translations } = await import('@/app/(site)/i18n/translations')
  const byHand = translations[lang] ?? {}
  const done: Record<string, string> = {}
  for (const line of lines) if (byHand[line]) done[line] = byHand[line]
  Object.assign(done, await remembered(lang, lines.filter((line) => !(line in done))))
  const missing = lines.filter((line) => !(line in done))
  if (missing.length) Object.assign(done, await translateNew(lang, missing))
  // a line the service couldn't do yet stays in English this time
  return toVtt(
    cues.map((cue) => ({ ...cue, text: done[cue.text] ?? cue.text })),
    true,
  )
}
