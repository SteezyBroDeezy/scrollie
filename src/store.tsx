import React, { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Folder, Reaction, ScrollieState } from './types'
import { loadState, saveState, isSaved as stateIsSaved, newFolder } from './state'
import { CARD_BY_ID } from './data'

interface ToastState {
  message: string
  undoLabel?: string
  onUndo?: () => void
}

interface SheetState {
  content: ReactNode
}

interface Store {
  state: ScrollieState
  isSaved: (cardId: string) => boolean
  reactionOf: (cardId: string) => Reaction | undefined

  react: (cardId: string, value: Reaction) => void
  setReaction: (cardId: string, value: Reaction | undefined) => void
  toggleInFolder: (folderId: string, cardId: string) => void
  createFolder: (name: string) => Folder
  renameFolder: (folderId: string, name: string) => void
  deleteFolder: (folderId: string) => void
  resetReactions: () => void
  setTextSize: (size: number) => void
  setTopicMuted: (topicId: string, muted: boolean) => void
  setTopicsMuted: (topicIds: string[], muted: boolean) => void

  toast: ToastState | null
  showToast: (t: ToastState) => void
  dismissToast: () => void

  sheet: SheetState | null
  openSheet: (content: ReactNode) => void
  closeSheet: () => void

  tab: 'feed' | 'saved' | 'you'
  setTab: (t: 'feed' | 'saved' | 'you') => void
  openFolderId: string | null
  setOpenFolderId: (id: string | null) => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ScrollieState>(() => loadState())
  const [toast, setToast] = useState<ToastState | null>(null)
  const [sheet, setSheet] = useState<SheetState | null>(null)
  const [tab, setTab] = useState<'feed' | 'saved' | 'you'>('feed')
  const [openFolderId, setOpenFolderId] = useState<string | null>(null)

  const update = (fn: (s: ScrollieState) => ScrollieState) => {
    setState((prev) => {
      const next = fn(prev)
      saveState(next)
      return next
    })
  }

  const store = useMemo<Store>(() => {
    const isSaved = (cardId: string) => stateIsSaved(state, cardId)
    const reactionOf = (cardId: string) => state.reactions[cardId]

    return {
      state,
      isSaved,
      reactionOf,

      react(cardId, value) {
        update((s) => {
          const current = s.reactions[cardId]
          const reactions = { ...s.reactions }
          if (current === value) delete reactions[cardId]
          else reactions[cardId] = value
          return { ...s, reactions }
        })
      },

      setReaction(cardId, value) {
        update((s) => {
          const reactions = { ...s.reactions }
          if (value === undefined) delete reactions[cardId]
          else reactions[cardId] = value
          return { ...s, reactions }
        })
      },

      toggleInFolder(folderId, cardId) {
        update((s) => ({
          ...s,
          folders: s.folders.map((f) =>
            f.id === folderId
              ? { ...f, items: f.items.includes(cardId) ? f.items.filter((i) => i !== cardId) : [...f.items, cardId] }
              : f
          ),
        }))
      },

      createFolder(name) {
        const folder = newFolder(name)
        update((s) => ({ ...s, folders: [...s.folders, folder] }))
        return folder
      },

      renameFolder(folderId, name) {
        update((s) => ({ ...s, folders: s.folders.map((f) => (f.id === folderId ? { ...f, name } : f)) }))
      },

      deleteFolder(folderId) {
        const removed = state.folders.find((f) => f.id === folderId)
        const index = state.folders.findIndex((f) => f.id === folderId)
        update((s) => ({ ...s, folders: s.folders.filter((f) => f.id !== folderId) }))
        setOpenFolderId(null)
        if (removed) {
          setToast({
            message: 'Folder deleted',
            undoLabel: 'Undo',
            onUndo: () => {
              update((s) => {
                const folders = [...s.folders]
                folders.splice(index, 0, removed)
                return { ...s, folders }
              })
            },
          })
        }
      },

      resetReactions() {
        const old = state.reactions
        update((s) => ({ ...s, reactions: {} }))
        setToast({
          message: 'Likes and dislikes cleared',
          undoLabel: 'Undo',
          onUndo: () => update((s) => ({ ...s, reactions: old })),
        })
      },

      setTextSize(size) {
        update((s) => ({ ...s, textSize: size }))
      },

      setTopicMuted(topicId, muted) {
        update((s) => ({
          ...s,
          mutedTopics: muted ? [...new Set([...s.mutedTopics, topicId])] : s.mutedTopics.filter((t) => t !== topicId),
        }))
      },

      setTopicsMuted(topicIds, muted) {
        update((s) => ({
          ...s,
          mutedTopics: muted
            ? [...new Set([...s.mutedTopics, ...topicIds])]
            : s.mutedTopics.filter((t) => !topicIds.includes(t)),
        }))
      },

      toast,
      showToast: setToast,
      dismissToast: () => setToast(null),

      sheet,
      openSheet: (content) => setSheet({ content }),
      closeSheet: () => setSheet(null),

      tab,
      setTab,
      openFolderId,
      setOpenFolderId,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, toast, sheet, tab, openFolderId])

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore must be used within a StoreProvider')
  return store
}

export function cardTitleOrQuote(cardId: string, maxLen = 64): string {
  const card = CARD_BY_ID[cardId]
  if (!card) return ''
  if (card.title) return card.title
  return card.text.length > maxLen ? `“${card.text.slice(0, maxLen)}…”` : `“${card.text}”`
}
