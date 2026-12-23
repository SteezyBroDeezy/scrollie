/**
 * The feed's simple scoring, ported from design/preview.html's taste() and
 * rank() functions. No AI service: a like or save raises that card's topic
 * and gives a smaller lift to its group; a dislike lowers them. The same
 * topic rarely repeats back to back, and a little randomness (the jitter
 * map) keeps the order from feeling too mechanical.
 */
import { CARDS, groupOfTopic, TOPIC_BY_ID, TOPIC_GROUPS } from './data'
import type { SampleCard, ScrollieState } from './types'
import { isSaved } from './state'

interface Taste {
  topicScore: Record<string, number>
  kindScore: Record<string, number>
  groupScore: Record<string, number>
}

export function computeTaste(state: ScrollieState): Taste {
  const topicScore: Record<string, number> = {}
  const kindScore: Record<string, number> = {}

  for (const card of CARDS) {
    const reaction = state.reactions[card.id]
    const base = reaction === 1 ? 1 : reaction === -1 ? -1.5 : 0
    const n = base + (isSaved(state, card.id) ? 0.6 : 0)
    topicScore[card.topic] = (topicScore[card.topic] ?? 0) + n
    kindScore[card.type] = (kindScore[card.type] ?? 0) + n * 0.3
  }

  const groupScore: Record<string, number> = {}
  for (const group of Object.keys(TOPIC_GROUPS)) {
    groupScore[group] = TOPIC_GROUPS[group].reduce((sum, topic) => sum + (topicScore[topic.id] ?? 0), 0)
  }

  // Blend each topic's score a bit toward its group's score, so liking one
  // topic in a group gives the others in that group a small lift too.
  for (const topicId of Object.keys(topicScore)) {
    const group = groupOfTopic(topicId)
    if (!group) continue
    topicScore[topicId] += (groupScore[group] - topicScore[topicId]) * 0.4
  }

  return { topicScore, kindScore, groupScore }
}

/**
 * Orders the cards not already shown (`doneIds`) and not filtered out by
 * `kindFilter` or muted topics, best score first. A fresh `jitter` map
 * should be passed in each time the feed is rebuilt from scratch, so the
 * random tie-breaker changes between sessions but stays stable within one
 * scroll.
 */
export function rankCards(
  state: ScrollieState,
  doneIds: string[],
  kindFilter: string,
  jitter: Record<string, number>
): SampleCard[] {
  const { topicScore, kindScore } = computeTaste(state)
  const doneSet = new Set(doneIds)
  let left = CARDS.filter(
    (c) => !doneSet.has(c.id) && (!kindFilter || c.type === kindFilter) && !state.mutedTopics.includes(c.topic)
  )
  const out: SampleCard[] = []
  const pastTopics = doneIds.map((id) => CARD_TOPIC[id]).filter((t): t is string => !!t)

  const countInPast = (topic: string) => pastTopics.filter((t) => t === topic).length

  const scoreOf = (card: SampleCard): number => {
    const last = pastTopics.at(-1)
    const secondLast = pastTopics.at(-2)
    const sameGroupAsLast = pastTopics.length > 0 && groupOfTopic(last!) === groupOfTopic(card.topic)
    return (
      (topicScore[card.topic] ?? 0) +
      (kindScore[card.type] ?? 0) +
      (jitter[card.id] ?? 0) -
      countInPast(card.topic) * 0.45 -
      (last === card.topic ? 1.6 : 0) -
      (secondLast === card.topic ? 0.5 : 0) -
      (sameGroupAsLast ? 0.4 : 0)
    )
  }

  while (left.length) {
    let best = left[0]
    let bestScore = scoreOf(best)
    for (const card of left.slice(1)) {
      const s = scoreOf(card)
      if (s > bestScore) {
        best = card
        bestScore = s
      }
    }
    out.push(best)
    left = left.filter((c) => c !== best)
    pastTopics.push(best.topic)
  }

  return out
}

const CARD_TOPIC: Record<string, string> = Object.fromEntries(CARDS.map((c) => [c.id, c.topic]))

export function newJitter(): Record<string, number> {
  return Object.fromEntries(CARDS.map((c) => [c.id, Math.random()]))
}

/** True if there's at least one other card of this topic the person has liked. */
export function whyRecommended(state: ScrollieState, card: SampleCard): string | null {
  const likedSameTopic = CARDS.some(
    (c) => c.topic === card.topic && c.id !== card.id && state.reactions[c.id] === 1
  )
  return likedSameTopic ? (TOPIC_BY_ID[card.topic]?.name ?? card.topic) : null
}
