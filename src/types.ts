export type CardType = 'quote' | 'idea' | 'book' | 'news'

export interface SampleCard {
  id: string
  type: CardType
  topic: string
  title: string | null
  text: string
  credit: string
  sourceName: string
  sourceUrl: string
  licence: string | null
  checked: boolean
}

export interface Topic {
  id: string
  name: string
  group: string
  card: string
  text: string
  art: [string, string, string]
}

export type Reaction = 1 | -1

export interface Folder {
  id: string
  name: string
  items: string[]
}

export interface ScrollieState {
  reactions: Record<string, Reaction>
  mutedTopics: string[]
  textSize: number
  folders: Folder[]
  /** Only meaningful once signed in — see docs/plan.md's users/{uid} layout. Empty for guests. */
  name: string
}

/** Grouping of topics, by their `group` field, in a stable display order. */
export type TopicGroups = Record<string, Topic[]>
