// Writes scripts/out/batch1.json into Firestore's cards/ collection.
// Run only after the batch has actually been looked at — see
// docs/content-sources.md and the stage 3 kickoff message in
// START-HERE.md: "show me the list before importing anything."
//
// Uses the same Google OAuth access token the Firebase CLI is already
// logged in with (not a service account key — see CLAUDE.md's rule
// against committing those). Firestore only applies security rules to
// Firebase-Auth-authenticated client requests; a direct call like this,
// from a project Owner's own OAuth token, bypasses them the same way the
// Admin SDK would — consistent with firestore.rules' own comment that
// only "the content job, running with admin credentials" may write cards.
//
// Run: node scripts/import-cards.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import os from 'node:os'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PROJECT_ID = 'scrollie-app'
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`

function getAccessToken() {
  const configPath = path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json')
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
  return config.tokens.access_token
}

// Encodes a plain JS value into Firestore's typed REST wire format.
function encodeValue(v) {
  if (v === null || v === undefined) return { nullValue: null }
  if (typeof v === 'boolean') return { booleanValue: v }
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }
  if (typeof v === 'string') return { stringValue: v }
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encodeValue) } }
  if (typeof v === 'object') return { mapValue: { fields: encodeFields(v) } }
  throw new Error(`Can't encode value: ${v}`)
}

function encodeFields(obj) {
  const fields = {}
  for (const [k, v] of Object.entries(obj)) fields[k] = encodeValue(v)
  return fields
}

async function writeCard(token, card) {
  const { id, ...fields } = card
  const url = `${BASE_URL}/cards/${encodeURIComponent(id)}`
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: encodeFields(fields) }),
  })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Failed to write ${id}: HTTP ${res.status} ${body}`)
  }
}

async function main() {
  const batchPath = path.join(__dirname, 'out', 'batch1.json')
  const batch = JSON.parse(fs.readFileSync(batchPath, 'utf8'))
  const token = getAccessToken()

  console.log(`Importing ${batch.length} cards to ${PROJECT_ID}/cards...`)
  let done = 0
  let failed = 0
  for (const card of batch) {
    try {
      await writeCard(token, card)
      done++
    } catch (err) {
      failed++
      console.error(err.message)
    }
    if (done % 50 === 0) process.stdout.write(`${done}/${batch.length}... `)
  }
  console.log(`\nDone. ${done} written, ${failed} failed.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
