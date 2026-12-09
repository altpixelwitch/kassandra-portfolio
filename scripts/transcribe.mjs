#!/usr/bin/env node
/* Listens to a video and writes down what is said, with timings (Emma, 9 Dec).

   Run by src/lib/captions.ts in a separate process, so a long or heavy job can
   never slow down or crash the website itself:

     node scripts/transcribe.mjs /path/to/video.mov

   Prints {"cues":[{"start":1.2,"end":4.8,"text":"…"}]} on its last line.

   The sound is taken out of the video with ffmpeg (16 kHz mono), then Whisper,
   an open speech-recognition model, runs on this server's own processor. The
   model is downloaded once, the first time, and kept with the uploads, so
   nothing is sent to any outside service. WHISPER_MODEL chooses the model. */
import { spawn } from 'node:child_process'
import path from 'node:path'

const file = process.argv[2]
if (!file) {
  console.error('usage: transcribe.mjs <video>')
  process.exit(2)
}

const MODEL = process.env.WHISPER_MODEL || 'Xenova/whisper-small.en'
const MAX_CHARS = 84

async function audioOf(video) {
  const { default: installer } = await import('@ffmpeg-installer/ffmpeg')
  return new Promise((resolve, reject) => {
    const ff = spawn(installer.path, ['-v', 'error', '-i', video, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'])
    const parts = []
    let errors = ''
    ff.stdout.on('data', (chunk) => parts.push(chunk))
    ff.stderr.on('data', (chunk) => (errors += chunk))
    ff.on('error', reject)
    ff.on('close', (code) => {
      if (code !== 0) return reject(new Error(`ffmpeg failed: ${errors.slice(0, 300)}`))
      const bytes = Buffer.concat(parts)
      const samples = new Float32Array(Math.floor(bytes.length / 4))
      for (let i = 0; i < samples.length; i++) samples[i] = bytes.readFloatLE(i * 4)
      resolve(samples)
    })
  })
}

/* long sentences are split at a comma or between words, so a subtitle is
   never more than two short lines on screen */
function tidy(chunks, duration) {
  const cues = []
  for (const chunk of chunks) {
    const text = String(chunk.text || '').replace(/\s+/g, ' ').trim()
    if (!text || /^\[.*\]$|^\(.*\)$/.test(text)) continue // [music], (sighs)
    let [start, end] = chunk.timestamp || []
    start = Number.isFinite(start) ? start : cues.at(-1)?.end ?? 0
    end = Number.isFinite(end) && end > start ? end : Math.min(duration, start + 4)
    if (text.length <= MAX_CHARS) {
      cues.push({ start, end, text })
      continue
    }
    // even pieces, broken between words, so no piece is left a single word
    const words = text.split(' ')
    const count = Math.ceil(text.length / MAX_CHARS)
    const target = text.length / count
    const pieces = []
    let current = ''
    for (const word of words) {
      const next = (current + ' ' + word).trim()
      if (current && next.length > target && pieces.length < count - 1) {
        pieces.push(current)
        current = word
      } else current = next
    }
    if (current) pieces.push(current)
    const total = pieces.reduce((sum, piece) => sum + piece.length, 0)
    let at = start
    for (const piece of pieces) {
      const length = ((end - start) * piece.length) / total
      cues.push({ start: at, end: at + length, text: piece })
      at += length
    }
  }
  return cues
}

try {
  const audio = await audioOf(file)
  const duration = audio.length / 16000
  if (duration < 0.5) {
    console.log(JSON.stringify({ cues: [] }))
    process.exit(0)
  }
  const { pipeline, env } = await import('@huggingface/transformers')
  env.cacheDir = path.join(process.env.UPLOADS_DIR || path.join(process.cwd(), 'uploads'), '.models')
  env.allowLocalModels = false
  const listen = await pipeline('automatic-speech-recognition', MODEL, {
    dtype: 'q8',
    device: 'cpu',
    session_options: { intraOpNumThreads: 1, interOpNumThreads: 1 },
  })
  const result = await listen(audio, {
    return_timestamps: true,
    chunk_length_s: 30,
    stride_length_s: 5,
  })
  const chunks = Array.isArray(result) ? result[0]?.chunks : result?.chunks
  const cues = tidy(chunks || [{ text: result?.text || '', timestamp: [0, duration] }], duration)
  console.log(JSON.stringify({ cues }))
  process.exit(0)
} catch (error) {
  console.error(error instanceof Error ? error.stack || error.message : String(error))
  process.exit(1)
}
