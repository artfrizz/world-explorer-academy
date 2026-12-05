import { execFile } from 'node:child_process'
import { mkdir, readFile, writeFile, access, rm } from 'node:fs/promises'
import { constants } from 'node:fs'
import { promisify } from 'node:util'
import sharp from 'sharp'

const run = promisify(execFile)

const map = JSON.parse(await readFile('scripts/pictogram-map.json', 'utf8'))
await mkdir('tmp-pictograms', { recursive: true })
await mkdir('src/pictograms', { recursive: true })

const exists = async file => { try { await access(file, constants.F_OK); return true } catch { return false } }

// A handful of ARASAAC PNGs are palette images that libpng refuses to decode,
// so they are re-encoded through the Windows imaging stack first.
const ps = (src, dst) => `
Add-Type -AssemblyName System.Drawing
$img=[System.Drawing.Image]::FromFile('${src.replace(/'/g, "''")}')
$bmp=New-Object System.Drawing.Bitmap($img.Width,$img.Height)
$g=[System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::Transparent)
$g.DrawImage($img,0,0,$img.Width,$img.Height)
$bmp.Save('${dst.replace(/'/g, "''")}',[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $img.Dispose()
`

const pending = []
for (const [slug, item] of Object.entries(map)) {
  if (!item.id) continue
  const file = `src/pictograms/${slug.replace(/[^a-z0-9_-]/gi, '_')}.webp`
  if (!await exists(file)) pending.push({ slug, id: item.id, file })
}
console.log(`repairing ${pending.length}`)

let ok = 0
const failed = []
for (const job of pending) {
  const png = `tmp-pictograms/${job.id}.png`
  const fixed = `tmp-pictograms/${job.id}-fixed.png`
  try {
    if (!await exists(png)) throw new Error('no png')
    if (!await exists(fixed)) {
      await run('powershell.exe', ['-NoProfile', '-Command', ps(png, fixed)], { windowsHide: true, timeout: 60000 })
    }
    await sharp(fixed)
      .resize(224, 224, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 82, alphaQuality: 90, effort: 4 })
      .toFile(job.file)
    ok++
  } catch (error) {
    failed.push({ slug: job.slug, id: job.id, error: String(error).slice(0, 120) })
  }
}
console.log(JSON.stringify({ ok, failed: failed.length, failures: failed }, null, 1))
await writeFile('scripts/pictogram-repair-report.json', JSON.stringify(failed, null, 1))
