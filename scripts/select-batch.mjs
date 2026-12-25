// Picks a first, few-hundred-card batch out of the larger candidate pools
// in scripts/out/*.json — capped per author/source so no single voice
// dominates the feed. Writes scripts/out/batch1.json for review. Doesn't
// touch Firestore; see scripts/import-cards.mjs for that, run only after
// the owner has looked at this batch.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(__dirname, 'out')

const wikiquote = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'wikiquote.json'), 'utf8'))
const cleveland = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'cleveland.json'), 'utf8'))

const PER_AUTHOR_CAP = 25
const CLEVELAND_CAP = 150

function capPerCredit(cards, cap) {
  const counts = {}
  const out = []
  for (const c of cards) {
    const key = c.credit.split(',')[0] // just the author/artist name
    counts[key] = counts[key] ?? 0
    if (counts[key] >= cap) continue
    counts[key]++
    out.push(c)
  }
  return out
}

const batch = [...capPerCredit(wikiquote, PER_AUTHOR_CAP), ...cleveland.slice(0, CLEVELAND_CAP)]

fs.writeFileSync(path.join(OUT_DIR, 'batch1.json'), JSON.stringify(batch, null, 2))

const byCredit = {}
for (const c of batch) {
  const key = `${c.sourceName} — ${c.credit.split(',')[0]}`
  byCredit[key] = (byCredit[key] ?? 0) + 1
}
console.log(`Batch 1: ${batch.length} cards total\n`)
for (const [k, n] of Object.entries(byCredit).sort((a, b) => b[1] - a[1])) {
  console.log(`  ${n.toString().padStart(3)}  ${k}`)
}
console.log(`\nWrote scripts/out/batch1.json`)
