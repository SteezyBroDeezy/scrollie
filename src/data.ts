import topicsJson from '../data/topics.json'
import sampleCardsJson from '../data/sample-cards.json'
import type { CardType, Card, Topic, TopicGroups } from './types'

export const TOPICS = topicsJson as Topic[]

export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]))

/** Topics grouped by their `group` field, in the order groups first appear in topics.json. */
export const TOPIC_GROUPS: TopicGroups = (() => {
  const groups: TopicGroups = {}
  for (const topic of TOPICS) {
    ;(groups[topic.group] ??= []).push(topic)
  }
  return groups
})()

export function groupOfTopic(topicId: string): string | undefined {
  return TOPIC_BY_ID[topicId]?.group
}

function indexById(cards: Card[]): Record<string, Card> {
  return Object.fromEntries(cards.map((c) => [c.id, c]))
}

/**
 * A stable "art variant" (0-3) per card, so the same topic's cards don't
 * all draw identical illustrations. Based on how many cards of that topic
 * came before this one in the current card list.
 */
function computeVariants(cards: Card[]): Record<string, number> {
  const counts: Record<string, number> = {}
  const out: Record<string, number> = {}
  for (const card of cards) {
    const n = counts[card.topic] ?? 0
    out[card.id] = n % 4
    counts[card.topic] = n + 1
  }
  return out
}

/**
 * CARDS starts as the bundled sample data (instant, works offline, no
 * network needed) and is swapped out for real cards from Firestore once
 * useLiveCards() finishes its first fetch — see src/firestoreCards.ts.
 * These are `let` bindings so every importer's reference stays live:
 * ES modules resolve `CARDS`/`CARD_BY_ID`/`CARD_VARIANT` at the point of
 * use, not at import time, so reassigning them here is visible everywhere
 * without those other modules re-importing anything.
 */
export let CARDS: Card[] = sampleCardsJson as Card[]
export let CARD_BY_ID: Record<string, Card> = indexById(CARDS)
export let CARD_VARIANT: Record<string, number> = computeVariants(CARDS)

const listeners = new Set<() => void>()

/** Notified every time setCards() swaps in a new card list. */
export function onCardsChanged(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function setCards(cards: Card[]): void {
  CARDS = cards
  CARD_BY_ID = indexById(cards)
  CARD_VARIANT = computeVariants(cards)
  listeners.forEach((fn) => fn())
}

const KIND_LABEL: Record<CardType, string> = {
  quote: 'Quote',
  idea: 'Idea',
  book: 'Book',
  news: 'News',
  art: 'Art',
  fact: 'Fact',
}

export function kindLabel(type: CardType): string {
  return KIND_LABEL[type] ?? type
}
