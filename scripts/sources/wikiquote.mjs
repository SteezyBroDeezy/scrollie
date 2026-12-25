// Fetches quotes from Wikiquote for a short, deliberately pre-20th-century
// list of authors (docs/content-sources.md: "Quotes from modern authors
// can still be copyrighted, so begin with older ones"). Parses the real
// wikitext bullet list rather than a flattened plain-text extract, so we
// get individual quotes with their citations, not a wall of prose.
//
// Run: node scripts/sources/wikiquote.mjs
// Writes: scripts/out/wikiquote.json (for hand review, not yet imported)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { makeId, HEADERS } from './card-format.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(__dirname, '..', 'out')

// (Wikiquote page title, display credit, topic id)
const AUTHORS = [
  ['Marcus Aurelius', 'Marcus Aurelius, Meditations', 'philosophy'],
  ['Seneca the Younger', 'Seneca', 'philosophy'],
  ['Confucius', 'Confucius', 'philosophy'],
  ['Michel de Montaigne', 'Michel de Montaigne', 'philosophy'],
  ['Ralph Waldo Emerson', 'Ralph Waldo Emerson', 'philosophy'],
  ['Henry David Thoreau', 'Henry David Thoreau', 'books'],
  ['Jane Austen', 'Jane Austen', 'books'],
  ['Mark Twain', 'Mark Twain', 'books'],
  ['Charles Darwin', 'Charles Darwin', 'science'],
  ['Frederick Douglass', 'Frederick Douglass', 'history'],
]

function cleanWikitext(s) {
  return s
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2') // [[target|display]] -> display
    .replace(/\[\[([^\]]+)\]\]/g, '$1') // [[target]] -> target
    .replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/g, '$1') // [url text] -> text
    .replace(/\[https?:\/\/[^\s\]]+\]/g, '') // [url] -> ''
    .replace(/'{2,3}/g, '') // ''italic''/'''bold''' markers
    .replace(/<ref[^>]*>.*?<\/ref>/gis, '')
    .replace(/<[^>]+>/g, '') // any remaining HTML tags
    .replace(/\s+/g, ' ')
    .trim()
}

async function fetchWikitext(title) {
  const url =
    'https://en.wikiquote.org/w/api.php?' +
    new URLSearchParams({ action: 'parse', page: title, prop: 'wikitext', format: 'json' })
  const res = await fetch(url, { headers: HEADERS })
  if (!res.ok) throw new Error(`Wikiquote fetch failed for ${title}: HTTP ${res.status}`)
  const data = await res.json()
  if (data.error) throw new Error(`Wikiquote error for ${title}: ${data.error.info}`)
  return data.parse.wikitext['*']
}

const COMMON_ENGLISH_WORDS = new Set([
  'the', 'and', 'of', 'to', 'is', 'that', 'it', 'in', 'a', 'but', 'not', 'for',
  'be', 'we', 'you', 'this', 'with', 'as', 'are', 'have', 'if', 'he', 'his',
  'what', 'all', 'or', 'can', 'do', 'one', 'who', 'so', 'our', 'by', 'an',
])

/** Rejects quotes in another script outright, and flags likely-untranslated
 * Latin among Latin-script text by checking for common English words — the
 * wikiquote pages for classical authors interleave original-language text
 * alongside the English translation as separate bullets. */
// Distinctively Latin, and not also common English words, so one hit is
// enough to call it Latin even in a short quote (where the common-English-
// word ratio check below has too few words to be reliable).
const LATIN_MARKERS = new Set([
  'qui', 'quod', 'cum', 'sed', 'nec', 'enim', 'atque', 'nisi', 'hoc', 'haec',
  'ergo', 'quae', 'esse', 'sibi', 'ipse', 'tamen', 'potest', 'nescit', 'mori',
  'qua', 'quam', 'vel', 'sine', 'apud', 'autem', 'igitur', 'utrum', 'numquam',
  // French markers too — Montaigne's page interleaves the French originals.
  "n'a", "s'il", "c'est", "l'on", "qu'il", 'rien', 'avec', 'dans', 'sans',
  'chez', 'ainsi', 'donc', 'mais', 'tout', 'tous', 'nous', 'vous', 'même',
])

function looksEnglish(text) {
  // Greek, Cyrillic, Hebrew/Arabic, and the big CJK ranges (untranslated
  // originals show up as separate bullets right alongside translations
  // on many of these pages).
  if (/[Ͱ-ϿЀ-ӿ֐-ࣿ㐀-鿿가-힯]/.test(text)) return false
  const words = text.toLowerCase().match(/[a-z']+/g) ?? []
  if (words.some((w) => LATIN_MARKERS.has(w))) return false
  if (words.length < 6) return true // too short to judge reliably either way
  const commonCount = words.filter((w) => COMMON_ENGLISH_WORDS.has(w)).length
  return commonCount / words.length >= 0.08
}

// Only the actual "Quotes" section holds things this person said. Other
// top-level sections ("Quotes about X", "See also", "External links")
// hold other people's words or bare links, not this person's quotes.
const EXCLUDED_WORK = /misattributed|disputed|unsourced|paraphrased|attributed/i

function extractQuotes(wikitext, title, credit, topic) {
  const lines = wikitext.split('\n')
  const quotes = []
  let currentWork = null
  let inQuotesSection = false

  for (const rawLine of lines) {
    const line = rawLine.trim()
    const topLevel = line.match(/^==([^=].*?)==$/)
    if (topLevel) {
      inQuotesSection = /^\s*quotes\s*$/i.test(topLevel[1])
      currentWork = null
      continue
    }
    if (!inQuotesSection) continue

    const workHeading = line.match(/^===+\s*(.+?)\s*===+$/)
    if (workHeading) {
      currentWork = cleanWikitext(workHeading[1])
      continue
    }
    if (currentWork && EXCLUDED_WORK.test(currentWork)) continue

    // A top-level bullet ("* text"), not a sub-bullet ("** citation").
    const bullet = line.match(/^\*(?!\*)\s*(.+)$/)
    if (bullet) {
      const text = cleanWikitext(bullet[1])
      const looksLikeCaption = text.startsWith('…') || text.startsWith('...')
      if (text.length >= 20 && text.length <= 400 && !looksLikeCaption && looksEnglish(text)) {
        quotes.push({ text, work: currentWork })
      }
    }
  }
  return quotes.map((q, i) => ({
    id: makeId('wq', `${title}-${i}`),
    type: 'quote',
    topic,
    title: null,
    text: q.text,
    credit: q.work ? `${credit}, ${q.work}` : credit,
    sourceName: 'Wikiquote',
    sourceUrl: `https://en.wikiquote.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
    licence: 'CC BY-SA',
    access: 'free',
  }))
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  const all = []
  for (const [title, credit, topic] of AUTHORS) {
    process.stdout.write(`Fetching ${title}... `)
    try {
      const wikitext = await fetchWikitext(title)
      const quotes = extractQuotes(wikitext, title, credit, topic)
      console.log(`${quotes.length} candidate quotes`)
      all.push(...quotes)
    } catch (err) {
      console.log(`FAILED: ${err.message}`)
    }
    await new Promise((r) => setTimeout(r, 300)) // be polite — well under Wikiquote's rate limit
  }
  fs.writeFileSync(path.join(OUT_DIR, 'wikiquote.json'), JSON.stringify(all, null, 2))
  console.log(`\nWrote ${all.length} candidate cards to scripts/out/wikiquote.json — review before importing.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
