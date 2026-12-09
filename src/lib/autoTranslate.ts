import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { sql } from '@payloadcms/db-postgres'
import { getPayloadClient } from './payload'

/* Automatic translation of text written in the dashboard (Emma, 9 Dec).

   The site's own words are translated by hand in i18n/translations.ts. Words
   Kass writes in the dashboard (About answers, news, film descriptions...)
   can't be listed there ahead of time, so when a visitor views the site in
   another language, the page asks for whatever is still in English, and this
   translates it once, remembers it in the machine_translations table, and
   serves the remembered copy from then on. Change a sentence in the
   dashboard and only that sentence is translated again.

   Translation service: DeepL when a DEEPL_API_KEY is set on the server (best
   quality), otherwise MyMemory, which is free and needs no account
   (MYMEMORY_EMAIL, if set, raises its daily allowance from 5,000 to 50,000
   characters). Whatever MyMemory can't do (its allowance runs out) is
   translated on this server by scripts/translate.mjs, with no limit.
   Only text that really is on the published site is ever sent. */

export const AUTO_LANGUAGES = ['fr', 'ru', 'es', 'de', 'it', 'zh-CN', 'ar'] as const
export type AutoLanguage = (typeof AUTO_LANGUAGES)[number]

export const normalizeText = (value: string) => value.replace(/\s+/g, ' ').trim()

const hash = (value: string) => createHash('sha256').update(value).digest('hex').slice(0, 40)

type Drizzle = { execute: (query: unknown) => Promise<{ rows: Array<Record<string, unknown>> }> }

async function drizzle(): Promise<Drizzle> {
  const payload = await getPayloadClient()
  return (payload.db as unknown as { drizzle: Drizzle }).drizzle
}

/* ---------- what is really on the site ---------- */

const GLOBALS = ['homepage', 'biography', 'contact-settings', 'website-settings'] as const
const COLLECTIONS = ['news', 'works', 'awards', 'spoken-word', 'writings', 'legal-pages'] as const
let published: { text: string; at: number } | null = null

function collectStrings(value: unknown, out: string[]) {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out))
  else if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectStrings(item, out)
  }
}

async function publishedText() {
  if (published && Date.now() - published.at < 60_000) return published.text
  const payload = await getPayloadClient()
  const strings: string[] = []
  const reads: Promise<void>[] = []
  for (const slug of GLOBALS) {
    reads.push(
      payload
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .findGlobal({ slug: slug as any, depth: 0, draft: false, overrideAccess: false })
        .then((doc) => collectStrings(doc, strings))
        .catch(() => undefined),
    )
  }
  for (const slug of COLLECTIONS) {
    reads.push(
      payload
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .find({ collection: slug as any, depth: 0, draft: false, limit: 1000, overrideAccess: false, pagination: false })
        .then((result) => collectStrings(result.docs, strings))
        .catch(() => undefined),
    )
  }
  await Promise.all(reads)
  published = { text: normalizeText(strings.join('\n')), at: Date.now() }
  return published.text
}

export async function onTheSite(texts: string[]) {
  const haystack = await publishedText()
  return texts.filter((text) => haystack.includes(text))
}

/* ---------- remembered translations ---------- */

export async function remembered(language: AutoLanguage, texts: string[]) {
  const found: Record<string, string> = {}
  if (!texts.length) return found
  const byHash = new Map(texts.map((text) => [hash(text), text]))
  const db = await drizzle()
  // hashes are hex, so a comma list is safe (drizzle would expand a JS array into ($1, $2...))
  const { rows } = await db.execute(sql`
    SELECT "source_hash", "text" FROM "machine_translations"
    WHERE "lang" = ${language} AND "source_hash" = ANY(string_to_array(${[...byHash.keys()].join(',')}, ','))
  `)
  for (const row of rows) {
    const english = byHash.get(String(row.source_hash))
    if (english) found[english] = String(row.text)
  }
  return found
}

async function remember(language: AutoLanguage, english: string, translated: string) {
  const db = await drizzle()
  await db.execute(sql`
    INSERT INTO "machine_translations" ("lang", "source_hash", "source", "text")
    VALUES (${language}, ${hash(english)}, ${english}, ${translated})
    ON CONFLICT ("lang", "source_hash") DO UPDATE SET "text" = EXCLUDED."text"
  `)
}

/* ---------- the translation services ---------- */

const DEEPL_CODES: Record<AutoLanguage, string> = {
  fr: 'FR', ru: 'RU', es: 'ES', de: 'DE', it: 'IT', 'zh-CN': 'ZH-HANS', ar: 'AR',
}

async function viaDeepL(language: AutoLanguage, texts: string[], key: string) {
  const host = key.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com'
  const response = await fetch(`${host}/v2/translate`, {
    method: 'POST',
    headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: texts, source_lang: 'EN', target_lang: DEEPL_CODES[language] }),
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) return texts.map(() => null)
  const data = (await response.json()) as { translations?: Array<{ text: string }> }
  return texts.map((_, index) => data.translations?.[index]?.text ?? null)
}

const decode = (value: string) =>
  value
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

/* MyMemory takes at most 500 bytes at a time: long answers go sentence by sentence */
function pieces(text: string) {
  const limit = 450
  if (Buffer.byteLength(text) <= limit) return [text]
  const sentences = text.match(/[^.!?…]+[.!?…]+["'”’)]*\s*|[^.!?…]+$/g) ?? [text]
  const out: string[] = []
  let current = ''
  for (const sentence of sentences) {
    if (Buffer.byteLength(current + sentence) > limit && current) {
      out.push(current.trim())
      current = ''
    }
    if (Buffer.byteLength(sentence) > limit) {
      // a very long sentence: split at commas, then at spaces
      for (const word of sentence.split(/(?<=[,;:])\s+|\s+/)) {
        if (Buffer.byteLength(current + ' ' + word) > limit && current) {
          out.push(current.trim())
          current = ''
        }
        current += (current ? ' ' : '') + word
      }
    } else current += sentence
  }
  if (current.trim()) out.push(current.trim())
  return out
}

let myMemoryResting = 0 // after the daily allowance runs out, wait an hour before asking again

async function viaMyMemory(language: AutoLanguage, text: string) {
  if (Date.now() < myMemoryResting) return null
  const parts: string[] = []
  for (const piece of pieces(text)) {
    const url = new URL('https://api.mymemory.translated.net/get')
    url.searchParams.set('q', piece)
    url.searchParams.set('langpair', `en|${language}`)
    if (process.env.MYMEMORY_EMAIL) url.searchParams.set('de', process.env.MYMEMORY_EMAIL)
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
      const data = (await response.json()) as {
        responseStatus?: number | string
        responseData?: { translatedText?: string }
        quotaFinished?: boolean
      }
      const translated = data.responseData?.translatedText ?? ''
      if (data.quotaFinished || /MYMEMORY WARNING|QUOTA/i.test(translated)) {
        myMemoryResting = Date.now() + 60 * 60 * 1000
        return null
      }
      if (Number(data.responseStatus) !== 200 || !translated.trim()) return null
      parts.push(decode(translated).trim())
    } catch {
      return null
    }
  }
  return parts.join(' ')
}

/* Translates what isn't remembered yet, remembers it, returns what it managed.
   A visit asks for a page's worth at most; anything left over is done on the
   next visit, so a slow service never holds a page up for long. */
export async function translateNew(language: AutoLanguage, texts: string[]) {
  const done: Record<string, string> = {}
  const started = Date.now()
  const key = process.env.DEEPL_API_KEY?.trim()
  if (key) {
    const results = await viaDeepL(language, texts, key).catch(() => texts.map(() => null))
    await Promise.all(
      texts.map(async (english, index) => {
        const translated = results[index]
        if (!translated) return
        done[english] = translated
        await remember(language, english, translated).catch(() => undefined)
      }),
    )
    return done
  }
  for (const english of texts) {
    if (Date.now() - started > 12_000 || Date.now() < myMemoryResting) break
    const translated = await viaMyMemory(language, english)
    if (!translated) continue
    done[english] = translated
    await remember(language, english, translated).catch(() => undefined)
  }
  // what the online service couldn't do (its daily allowance ran out, or it
  // was slow) is done on this server, with no limit
  const left = texts.filter((english) => !(english in done))
  if (left.length) Object.assign(done, await onThisServer(language, left, 14_000))
  return done
}

/* ---------- translating on this server (scripts/translate.mjs) ---------- */

const working = new Map<string, Promise<Record<string, string>>>()

function runLocal(language: AutoLanguage, texts: string[]) {
  return new Promise<Record<string, string>>((resolve) => {
    const script = path.join(process.cwd(), 'scripts', 'translate.mjs')
    const child = spawn(process.execPath, ['--max-old-space-size=1536', script, language], {
      env: process.env,
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    let out = ''
    let err = ''
    child.stdout.on('data', (chunk) => (out += chunk))
    child.stderr.on('data', (chunk) => (err += chunk))
    const timer = setTimeout(() => child.kill('SIGKILL'), 10 * 60 * 1000)
    child.on('error', () => resolve({}))
    child.on('close', async (code) => {
      clearTimeout(timer)
      const done: Record<string, string> = {}
      if (code !== 0) {
        console.error('[translate]', language, code, err.slice(-400))
        return resolve(done)
      }
      try {
        const results = JSON.parse(out.trim().split('\n').at(-1) || '[]') as Array<string | null>
        for (let i = 0; i < texts.length; i++) {
          const translated = results[i]?.trim()
          if (!translated) continue
          done[texts[i]] = translated
          // remembered even if the page that asked has stopped waiting
          await remember(language, texts[i], translated).catch(() => undefined)
        }
      } catch (error) {
        console.error('[translate]', error)
      }
      resolve(done)
    })
    child.stdin.end(JSON.stringify(texts))
  })
}

/* Waits up to `wait` ms. A first run downloads the model and can take longer:
   it carries on in the background and the next visit gets the result. */
async function onThisServer(language: AutoLanguage, texts: string[], wait: number) {
  const key = `${language}:${texts.join('\u0000')}`
  let job = working.get(key)
  if (!job) {
    job = runLocal(language, texts).finally(() => working.delete(key))
    working.set(key, job)
  }
  return Promise.race([job, new Promise<Record<string, string>>((resolve) => setTimeout(() => resolve({}), wait))])
}
