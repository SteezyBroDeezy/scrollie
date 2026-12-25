import { useEffect, useRef, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from './firebase'
import { setCards } from './data'
import type { Card } from './types'

const CACHE_KEY = 'scrollie-cards-cache-v1'
// Fetching the whole collection costs one Firestore read per document —
// 400 cards today is nothing against the free plan's 50,000 reads/day
// (docs/plan.md), but revisit this (pagination, or only fetching what
// changed) once the catalog or the number of people using the app grows
// a lot further.
const REFETCH_AFTER_MS = 60 * 60 * 1000 // 1 hour

interface Cache {
  fetchedAt: number
  cards: Card[]
}

function loadCache(): Cache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? (JSON.parse(raw) as Cache) : null
  } catch {
    return null
  }
}

function saveCache(cards: Card[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), cards }))
  } catch {
    // Storage full or disabled — the fetched cards still render this
    // session, they just won't be cached for next time.
  }
}

async function fetchCardsFromFirestore(): Promise<Card[]> {
  const snap = await getDocs(collection(db, 'cards'))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Card, 'id'>) }))
}

/**
 * Loads real cards from Firestore on mount, falling back to whatever's
 * cached from last time (or the bundled sample data, until the very
 * first successful fetch ever) if the network is unavailable — "one
 * broken source never breaks the feed" extends to the network itself.
 * Returns a bump counter the Feed can depend on to know when to rebuild.
 */
export function useLiveCards(): { version: number; loading: boolean; error: string | null } {
  const [version, setVersion] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const didInit = useRef(false)

  useEffect(() => {
    if (didInit.current) return
    didInit.current = true

    const cache = loadCache()
    if (cache && cache.cards.length > 0) {
      setCards(cache.cards)
      setVersion((v) => v + 1)
    }

    const fresh = !cache || Date.now() - cache.fetchedAt > REFETCH_AFTER_MS
    if (!fresh) {
      setLoading(false)
      return
    }

    fetchCardsFromFirestore()
      .then((cards) => {
        if (cards.length === 0) return // don't replace good data with an empty read
        setCards(cards)
        saveCache(cards)
        setVersion((v) => v + 1)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not load new cards')
        // Sample data or the last cache is still showing — not a dead end.
      })
      .finally(() => setLoading(false))
  }, [])

  return { version, loading, error }
}
