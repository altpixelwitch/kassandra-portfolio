import { NextResponse } from 'next/server'
import {
  AUTO_LANGUAGES,
  type AutoLanguage,
  normalizeText,
  onTheSite,
  remembered,
  translateNew,
} from '@/lib/autoTranslate'

/* The page asks here for translations of the dashboard text it is showing
   (see lib/autoTranslate.ts and i18n/pageTranslator.ts). */

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const MAX_TEXTS = 80
const MAX_LENGTH = 5000
const visits = new Map<string, { count: number; since: number }>()

function tooMany(ip: string) {
  const now = Date.now()
  const visit = visits.get(ip)
  if (!visit || now - visit.since > 60_000) {
    visits.set(ip, { count: 1, since: now })
    if (visits.size > 5000) visits.clear()
    return false
  }
  visit.count += 1
  return visit.count > 30
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (tooMany(ip)) return NextResponse.json({ translations: {} }, { status: 429 })

  let body: { language?: unknown; texts?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ translations: {} }, { status: 400 })
  }
  const language = body.language as AutoLanguage
  if (!AUTO_LANGUAGES.includes(language) || !Array.isArray(body.texts)) {
    return NextResponse.json({ translations: {} }, { status: 400 })
  }
  const asked = [
    ...new Set(
      body.texts
        .filter((text): text is string => typeof text === 'string')
        .map(normalizeText)
        .filter((text) => text.length > 1 && text.length <= MAX_LENGTH && /\p{L}/u.test(text)),
    ),
  ].slice(0, MAX_TEXTS)

  try {
    const real = await onTheSite(asked)
    const translations = await remembered(language, real)
    const missing = real.filter((text) => !(text in translations))
    if (missing.length) Object.assign(translations, await translateNew(language, missing))
    return NextResponse.json(
      { translations },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (error) {
    console.error('[site-translate]', error)
    const reason = error instanceof Error ? error.message.slice(0, 200) : 'unknown'
    return NextResponse.json({ translations: {}, reason }, { status: 500 })
  }
}
