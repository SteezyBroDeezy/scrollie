import type { Folder, Reaction, ScrollieState } from './types'

const STORAGE_KEY = 'scrollie-v1'

function freshState(): ScrollieState {
  return {
    reactions: {},
    mutedTopics: [],
    textSize: 1,
    folders: [],
    name: '',
  }
}

export function loadState(): ScrollieState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return freshState()
    const parsed = JSON.parse(raw)
    return { ...freshState(), ...parsed }
  } catch {
    return freshState()
  }
}

export function saveState(state: ScrollieState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage full or disabled (private browsing). The app still works
    // for this session, it just won't remember next time.
  }
}

export function isSaved(state: ScrollieState, cardId: string): boolean {
  return state.folders.some((f) => f.items.includes(cardId))
}

export function newFolder(name: string): Folder {
  return { id: 'f' + Date.now() + Math.random().toString(36).slice(2, 7), name, items: [] }
}

export function reactionOf(state: ScrollieState, cardId: string): Reaction | undefined {
  return state.reactions[cardId]
}
