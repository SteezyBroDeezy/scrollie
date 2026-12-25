/**
 * The one card shape every source converter must produce — see
 * docs/content-sources.md's "One card format" and docs/plan.md's
 * proposed cards/{cardId} layout. Scripts in this folder each fetch
 * from one source and write candidate cards to a local JSON file for
 * hand review; nothing here writes to Firestore directly (see
 * scripts/import-cards.mjs for that, run only after review).
 *
 * @typedef {Object} Card
 * @property {string} id - stable, derived from the source so re-running never duplicates
 * @property {'quote'|'idea'|'book'|'fact'|'art'} type
 * @property {string} topic - an id from data/topics.json
 * @property {string|null} title
 * @property {string} text
 * @property {string} credit
 * @property {string} sourceName
 * @property {string} sourceUrl
 * @property {string} licence
 * @property {'free'} access - everything in this starting mix is free to read
 */

export function makeId(sourceTag, naturalKey) {
  // Deterministic, so re-fetching the same source item never creates a
  // duplicate card — the content job (stage 3's later automation) will
  // rely on this same property to skip repeats.
  return `${sourceTag}-${naturalKey}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
}

export const HEADERS = {
  'User-Agent': 'Scrollie/1.0 (personal project; contact: joecarlhoward@gmail.com)',
}
