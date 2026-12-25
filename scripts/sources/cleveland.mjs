// Fetches art with a short "did you know" fact from the Cleveland Museum
// of Art's Open Access API — CC0-licensed, no key needed, no rate limit
// stated (docs/content-sources.md). Only takes pieces that are CC0, have
// an image, and have a did_you_know fact actually filled in.
//
// Run: node scripts/sources/cleveland.mjs
// Writes: scripts/out/cleveland.json (for hand review, not yet imported)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeId, HEADERS } from './card-format.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(__dirname, '..', 'out')
const PAGE_SIZE = 100
const PAGES = 6 // 600 artworks scanned, enough to collect a few hundred with did_you_know filled in

function stripHtml(s) {
  return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

async function fetchPage(skip) {
  const url =
    'https://openaccess-api.clevelandart.org/api/artworks?' +
    new URLSearchParams({ cc0: '1', has_image: '1', limit: String(PAGE_SIZE), skip: String(skip) })
  const res = await fetch(url, { headers: HEADERS })
  if (!res.ok) throw new Error(`Cleveland fetch failed: HTTP ${res.status}`)
  return res.json()
}

function toCard(a) {
  if (!a.did_you_know) return null
  const fact = stripHtml(a.did_you_know)
  if (fact.length < 20 || fact.length > 400) return null
  const image = a.images?.web?.url
  if (!image) return null
  return {
    id: makeId('cma', a.id),
    type: 'art',
    topic: 'history',
    title: a.title || null,
    text: fact,
    credit: `${a.creators?.map((c) => c.description).filter(Boolean).join(', ') || 'Unknown artist'}${a.creation_date ? ', ' + a.creation_date : ''}`,
    sourceName: 'Cleveland Museum of Art',
    sourceUrl: a.url,
    licence: 'CC0',
    access: 'free',
    image,
    imageCredit: a.creditline || 'The Cleveland Museum of Art',
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  const cards = []
  for (let page = 0; page < PAGES; page++) {
    const skip = page * PAGE_SIZE
    process.stdout.write(`Fetching artworks ${skip}-${skip + PAGE_SIZE}... `)
    const data = await fetchPage(skip)
    let kept = 0
    for (const a of data.data) {
      const card = toCard(a)
      if (card) {
        cards.push(card)
        kept++
      }
    }
    console.log(`${kept} usable`)
    await new Promise((r) => setTimeout(r, 300))
  }
  fs.writeFileSync(path.join(OUT_DIR, 'cleveland.json'), JSON.stringify(cards, null, 2))
  console.log(`\nWrote ${cards.length} candidate cards to scripts/out/cleveland.json — review before importing.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
