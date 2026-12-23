import topicsJson from '../data/topics.json'
import sampleCardsJson from '../data/sample-cards.json'
import type { CardType, SampleCard, Topic, TopicGroups } from './types'

export const TOPICS = topicsJson as Topic[]
export const CARDS = sampleCardsJson as SampleCard[]

export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]))
export const CARD_BY_ID: Record<string, SampleCard> = Object.fromEntries(CARDS.map((c) => [c.id, c]))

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

/**
 * A stable "art variant" (0-3) for each card, so the same topic's cards
 * don't all draw identical illustrations. Based on how many cards of that
 * topic came before this one in data/sample-cards.json.
 */
export const CARD_VARIANT: Record<string, number> = (() => {
  const counts: Record<string, number> = {}
  const out: Record<string, number> = {}
  for (const card of CARDS) {
    const n = (counts[card.topic] ?? 0)
    out[card.id] = n % 4
    counts[card.topic] = n + 1
  }
  return out
})()

const KIND_LABEL: Record<CardType, string> = {
  quote: 'Quote',
  idea: 'Idea',
  book: 'Book',
  news: 'News',
}

export function kindLabel(type: CardType): string {
  return KIND_LABEL[type]
}
