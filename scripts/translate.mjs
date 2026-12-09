#!/usr/bin/env node
/* Translates English lines on this server, with no daily limit (Emma, 9 Dec:
   the free online service ran out and subtitles fell back to English).

   Run by src/lib/autoTranslate.ts in its own process:

     echo '["Hello there.", "Goodbye."]' | node scripts/translate.mjs it

   Prints a JSON array of translations (null where a line failed) on its last
   line. Uses the small open Opus-MT models, one per language, downloaded once
   and kept with the uploads. Nothing is sent to any outside service. */
import path from 'node:path'

const MODELS = {
  fr: 'Xenova/opus-mt-en-fr',
  ru: 'Xenova/opus-mt-en-ru',
  es: 'Xenova/opus-mt-en-es',
  de: 'Xenova/opus-mt-en-de',
  it: 'Xenova/opus-mt-en-it',
  'zh-CN': 'Xenova/opus-mt-en-zh',
  ar: 'Xenova/opus-mt-en-ar',
}

const language = process.argv[2]
const model = MODELS[language]
if (!model) {
  console.error(`no model for ${language}`)
  process.exit(2)
}

let input = ''
for await (const chunk of process.stdin) input += chunk
const texts = JSON.parse(input || '[]')

try {
  const { pipeline, env } = await import('@huggingface/transformers')
  env.cacheDir = path.join(process.env.UPLOADS_DIR || path.join(process.cwd(), 'uploads'), '.models')
  env.allowLocalModels = false
  const translate = await pipeline('translation', model, {
    dtype: 'q8',
    device: 'cpu',
    session_options: { intraOpNumThreads: 1, interOpNumThreads: 1 },
  })
  const out = []
  for (const text of texts) {
    try {
      // long lines go sentence by sentence, which these models handle best
      const sentences = String(text).match(/[^.!?…]+[.!?…]+["'”’)]*\s*|[^.!?…]+$/g) ?? [String(text)]
      const parts = []
      for (const sentence of sentences) {
        if (!sentence.trim()) continue
        const result = await translate(sentence.trim(), { max_new_tokens: 256 })
        parts.push((Array.isArray(result) ? result[0]?.translation_text : result?.translation_text) ?? '')
      }
      const joined = parts.join(language === 'zh-CN' ? '' : ' ').trim()
      out.push(joined || null)
    } catch {
      out.push(null)
    }
  }
  console.log(JSON.stringify(out))
  process.exit(0)
} catch (error) {
  console.error(error instanceof Error ? error.stack || error.message : String(error))
  process.exit(1)
}
