import { execFile } from 'node:child_process'
import { mkdir, readFile, writeFile, access, copyFile } from 'node:fs/promises'
import { constants } from 'node:fs'
import { promisify } from 'node:util'
import sharp from 'sharp'

const run = promisify(execFile)

// ARASAAC answers one request at a time from this network but each request is
// fast, so the downloader stays sequential and retries the occasional timeout.
const map = JSON.parse(await readFile('scripts/pictogram-map.json', 'utf8'))
const entries = Object.entries(map).filter(([, item]) => item.id)
await mkdir('src/pictograms', { recursive: true })
await mkdir('tmp-pictograms', { recursive: true })

const force = process.argv.includes('--force')
const exists = async file => { try { await access(file, constants.F_OK); return true } catch { return false } }

const pending = []
for (const [slug, item] of entries) {
  const file = `src/pictograms/${slug.replace(/[^a-z0-9_-]/gi, '_')}.webp`
  if (!force && await exists(file)) continue
  pending.push({ slug, id: item.id, file })
}
console.log(`pending ${pending.length}`)

let done = 0
const failures = []
for (const job of pending) {
  const png = `tmp-pictograms/${job.id}.png`
  let ok = false
  for (let attempt = 0; attempt < 3 && !ok; attempt++) {
    if (await exists(png)) { ok = true; break }
    try {
      await run('curl.exe', ['-4', '-sS', '--max-time', '20', '-o', png, `https://static.arasaac.org/pictograms/${job.id}/${job.id}_300.png`], { windowsHide: true })
      ok = await exists(png)
    } catch {}
  }
  if (!ok) { failures.push({ slug: job.slug, id: job.id, stage: 'download' }); done++; continue }
  try {
    const png_size = (await readFile(png)).length
    if (png_size < 500) throw new Error(`empty ${png_size}`)
    await sharp(png)
      .resize(224, 224, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 82, alphaQuality: 90, effort: 4 })
      .toFile(job.file)
  } catch (error) {
    failures.push({ slug: job.slug, id: job.id, stage: 'convert', error: String(error) })
  }
  done++
  if (done % 25 === 0) console.log(`${done}/${pending.length} done, ${failures.length} failed`)
}
await writeFile('scripts/pictogram-download-report.json', JSON.stringify(failures, null, 1))
console.log(JSON.stringify({ ok: done - failures.length, failed: failures.length, failures: failures.slice(0, 20) }))
